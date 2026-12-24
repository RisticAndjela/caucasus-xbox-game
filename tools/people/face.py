"""Paint a MakeHuman face over the soft face of a scanned person.

    python face.py <name> <people folder> <faces folder> [probe]

The front of the head gets its own 512 px tile, laid straight on from the front.
Eyes, nose, mouth and chin of the painted face are pulled onto those of the scan.
Marks are in a view 400 px = 26 cm wide, centred 17 cm below the top of the head.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
name, root, faces = sys.argv[1:4]; probe = len(sys.argv) > 4
W = .26
# scan marks: eyes, nose base, mouth corners, chin; face marks the same in a 500 px view
S = {
 'luka':  dict(at=[(142,160),(258,160),(200,238),(158,272),(243,272),(200,350)], of=[(250,238),(202,287),(298,287),(250,372)]),
 'ana':   dict(at=[(158,185),(265,184),(209,242),(178,275),(242,275),(208,335)], of=[(250,216),(209,262),(291,262),(250,335)]),
 'irakli':dict(at=[(147,162),(243,160),(198,240),(152,275),(247,275),(200,342)], of=[(250,235),(205,281),(295,281),(250,372)]),
 'tamar': dict(at=[(147,150),(253,150),(204,262),(158,292),(248,292),(203,345)], of=[(250,214),(209,260),(291,260),(250,330)]),
 'vakho': dict(at=[(135,165),(258,163),(203,268),(150,295),(250,295),(200,365)], of=[(250,238),(205,281),(295,281),(250,355)], low=.60),
 'dato':  dict(at=[(143,133),(243,135),(188,212),(143,245),(240,246),(196,322)], of=[(250,238),(205,281),(295,281),(250,355)], pitch=.45),
 'maia':  dict(at=[(161,142),(263,142),(212,204),(172,237),(254,237),(213,298)], of=[(250,214),(210,260),(290,260),(250,332)]),
 'nino':  dict(at=[(152,123),(256,123),(203,190),(165,222),(242,222),(203,277)], of=[(250,216),(209,262),(291,262),(250,336)]),
}[name]
d = f'{root}/{name}'; keep = d + '/first'
if not os.path.exists(keep):
    os.makedirs(keep)
    for f in ('frames.bin', 'color.jpg', 'normal.jpg'): os.rename(f'{d}/{f}', f'{keep}/{f}')
c = json.load(open(d + '/meta.json'))['count']; F = np.fromfile(keep + '/frames.bin', '<f4').reshape(-1, c, 8); a = F[8].astype(float)
C = np.asarray(Image.open(keep + '/color.jpg').convert('RGB')).astype('f4') / 255
top = a[:, 1].max(); hd = a[a[:, 1] > top - .24]; cx = np.median(hd[:, 0]); cy = top - .17; cz = np.median(hd[:, 2])
p = a[:, :3] - [cx, cy, cz]; th = S.get('pitch', 0); ct, st = np.cos(th), np.sin(th)
R = np.array([[1, 0, 0], [0, ct, st], [0, -st, ct]])  # lifts a bowed head
p = p @ R.T; n = a[:, 3:6] @ R.T
if th: p[:, 1] -= -.02
N = 512; q = np.column_stack([(p[:, 0] / W + .5) * N, (.5 - p[:, 1] / W) * N])
T = q.reshape(-1, 3, 2); Z = p[:, 2].reshape(-1, 3); UV = a[:, 6:].reshape(-1, 3, 2); nz = n[:, 2].reshape(-1, 3)
depth = np.full((N, N), -9.); tile = np.zeros((N, N, 3), 'f4'); near = np.where((p[:, 1].reshape(-1, 3).max(1) > -.2) & (nz.mean(1) > -.1))[0]
def cover(t):
    x0, y0 = np.maximum(np.floor(t.min(0)).astype(int), 0); x1, y1 = np.minimum(np.ceil(t.max(0)).astype(int) + 1, N)
    if x1 <= x0 or y1 <= y0: return None
    X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); (ax, ay), (bx, by), (gx, gy) = t
    D = (by - gy) * (ax - gx) + (gx - bx) * (ay - gy)
    if abs(D) < 1e-9: return None
    u = ((by - gy) * (X - gx) + (gx - bx) * (Y - gy)) / D; v = ((gy - ay) * (X - gx) + (ax - gx) * (Y - gy)) / D; w = 1 - u - v
    m = (u >= -.02) & (v >= -.02) & (w >= -.02)
    return (slice(y0, y1), slice(x0, x1)), m, np.stack([u, v, w], -1)
for k in near:
    r = cover(T[k])
    if not r: continue
    s, m, b = r; z = b @ Z[k]; m &= z > depth[s]
    if not m.any(): continue
    uv = b @ UV[k]; h, w_ = C.shape[:2]; col = C[np.clip((uv[..., 1] * h).astype(int), 0, h - 1), np.clip((uv[..., 0] * w_).astype(int), 0, w_ - 1)]
    depth[s] = np.where(m, z, depth[s]); tile[s] = np.where(m[..., None], col, tile[s])
if probe:
    from PIL import ImageDraw
    im = Image.fromarray((tile * 255).astype('u1')).resize((800, 800)); g = ImageDraw.Draw(im)
    for i in range(0, 800, 50): g.line([(i, 0), (i, 800)], fill=(0, 130, 0) if i % 200 else (255, 0, 0)); g.line([(0, i), (800, i)], fill=(0, 130, 0) if i % 200 else (255, 0, 0))
    im.save(name + '-marks.jpg'); sys.exit()
at = np.array(S['at'], float) / 400 * N; e = json.load(open(f'{faces}/{name}.json'))['eyes']; of = np.array(e + [[x / 500 * 1024, y / 500 * 1024] for x, y in S['of']])
# thin plate spline from the tile to the painted face
def tps(P, Q, X):
    U = lambda r: r * r * np.log(r + 1e-9); K = U(np.linalg.norm(P[:, None] - P[None], axis=2)); L = np.block([[K, np.ones((len(P), 1)), P], [np.ones((1, len(P))), np.zeros((1, 3))], [P.T, np.zeros((2, 3))]])
    w = np.linalg.solve(L, np.vstack([Q, np.zeros((3, 2))])); return U(np.linalg.norm(X[:, None] - P[None], axis=2)) @ w[:-3] + w[-3] + X @ w[-2:]
yy, xx = np.mgrid[0:N, 0:N]; X = np.column_stack([xx.ravel(), yy.ravel()]).astype(float); M = tps(at, of, X)
face = np.asarray(Image.open(f'{faces}/{name}.png').convert('RGBA')).astype('f4') / 255
x, y = np.clip(M[:, 0], 0, 1022), np.clip(M[:, 1], 0, 1022); xi, yi = x.astype(int), y.astype(int); fx, fy = (x - xi)[:, None], (y - yi)[:, None]
mh = ((face[yi, xi] * (1 - fx) + face[yi, xi + 1] * fx) * (1 - fy) + (face[yi + 1, xi] * (1 - fx) + face[yi + 1, xi + 1] * fx) * fy).reshape(N, N, 4)
eyes = at[:2].mean(0); chin = at[5]; span = np.linalg.norm(at[1] - at[0]); mid = (eyes + chin) / 2 + [0, -.10 * span]
ry = (chin[1] - eyes[1]) / 2 + .42 * span; rx = .98 * span
low = S.get('low')
r = np.hypot((xx - mid[0]) / rx, (yy - mid[1]) / ry); mask = np.clip((1 - r) / .26, 0, 1)
if low: mask *= np.clip((eyes[1] + (chin[1] - eyes[1]) * low - yy) / (.10 * N) + .5, 0, 1)
mask = mask * mask * (3 - 2 * mask) * (mh[..., 3] > .95)
lum = lambda i: i @ np.array([.3, .59, .11], 'f4')
sk = (mask > .5) & (tile[..., 0] > tile[..., 2] + .02); k = np.median(tile[sk], 0) / np.median(mh[sk][:, :3], 0); g = k.mean(); k = (g + (k - g) * .7) * 1.0
print(name, 'gain', np.round(k, 2)); mc = mh[..., :3]; l = lum(mc)[..., None]
mc = (mc * k); m3 = mask[..., None]; new = tile * (1 - m3) + mc * m3
# hair and hats in front of the face stay
hair = np.clip((.55 * np.median(lum(tile[sk])) - np.asarray(Image.fromarray((lum(tile) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(7))).astype('f4') / 255) / .06, 0, 1) if name in ('ana', 'maia', 'nino') else np.zeros((N, N), 'f4')
hair *= (r > .55); new = new * (1 - hair[..., None]) + tile * hair[..., None]
fill = depth < -8; new[fill] = np.median(tile[sk], 0)
# which triangles move to the tile: turned to the front, not hidden behind others, inside the mask
A = np.zeros(len(T), bool)
for t in near:
    ctr = T[t].mean(0); xi, yi = np.clip(ctr.astype(int), 0, N - 1); v = T[t]
    if v.min() < 2 or v.max() > N - 3: continue
    if Z[t].mean() < depth[yi, xi] - .012 or nz[t].min() < .12: continue
    if np.hypot((ctr[0] - mid[0]) / rx, (ctr[1] - mid[1]) / ry) < 1.12: A[t] = True
sel = np.repeat(A, 3); u = F[0][:, 6:].copy(); small = 1536 / 2048
nu = u * small; nu[sel] = np.column_stack([(1536 + q[sel][:, 0]) / 2048, q[sel][:, 1] / 2048])
G = F.copy(); G[:, :, 6:] = nu; G.tofile(d + '/frames.bin')
im = Image.new('RGB', (2048, 2048), (40, 38, 36)); im.paste(Image.open(keep + '/color.jpg').convert('RGB').resize((1536, 1536), Image.LANCZOS), (0, 0))
im.paste(Image.fromarray((new.clip(0, 1) * 255).astype('u1')), (1536, 0)); im.save(d + '/color.jpg', quality=93)
# wrinkles and pores from the painted face, as relief
h = lum(new); s = np.asarray(Image.fromarray((h * 255).astype('u1')).filter(ImageFilter.GaussianBlur(5))).astype('f4') / 255; dh = np.clip(h - s, -.08, .08) * mask
gy, gx = np.gradient(dh); nn = np.dstack([-gx * 7, gy * 7, np.ones_like(gx)]); nn /= np.linalg.norm(nn, axis=2, keepdims=True)
nm = Image.new('RGB', (1024, 1024), (128, 128, 255)); nm.paste(Image.open(keep + '/normal.jpg').convert('RGB').resize((768, 768), Image.LANCZOS), (0, 0)); nm.paste(Image.fromarray(((nn * .5 + .5) * 255).astype('u1')).resize((256, 256), Image.LANCZOS), (768, 0)); nm.save(d + '/normal.jpg', quality=93)
print('moved', A.sum(), 'triangles')

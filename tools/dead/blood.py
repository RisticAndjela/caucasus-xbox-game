"""Blood on the ground and on the stage, and what feet and hands left of it: one picture of how thick it lies.

    python blood.py assets/dead/blood.webp
"""
import math, sys
import numpy as np
from PIL import Image, ImageFilter
ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, 'f4') - a) / (b - a), 0, 1))
def noise(w, h, cells, seed, octaves=4, stretch=1.):
    r = np.random.default_rng(seed); out = np.zeros((h, w), 'f4'); amp = .5; total = 0
    for o in range(octaves):
        cx = max(2, int(cells * 2 ** o * w / max(w, h) / stretch)) + 1; cy = max(2, int(cells * 2 ** o * h / max(w, h))) + 1
        out += amp * np.asarray(Image.fromarray(r.random((cy, cx)).astype('f4')).resize((w, h), Image.BICUBIC)); total += amp; amp *= .55
    return out / total
def grid(w, h): return np.meshgrid((np.arange(w) + .5) / w, (np.arange(h) + .5) / h)
def frame(w, h, m=.03): x, y = grid(w, h); return ss(np.minimum(np.minimum(x, 1 - x) * w / min(w, h), np.minimum(y, 1 - y) * h / min(w, h)), 0, m)
def blur(a, r): return np.asarray(Image.fromarray((a.clip(0, 1) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype('f4') / 255
def drops(w, h, spots, seed):
    """Round drops; those thrown from afar are drawn out and end in a tail."""
    r = np.random.default_rng(seed); a = np.zeros((h, w), 'f4')
    for cx, cy, rad, ang, long in spots:
        R = int(rad * long * 1.6 + 4); x0, x1, y0, y1 = max(0, int(cx - R)), min(w, int(cx + R)), max(0, int(cy - R)), min(h, int(cy + R))
        if x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1) - cx, np.arange(y0, y1) - cy); u = X * math.cos(ang) + Y * math.sin(ang); v = -X * math.sin(ang) + Y * math.cos(ang)
        taper = 1 - .75 * np.clip(u / (rad * long), 0, 1) * min(1, long - 1); d = np.hypot(u / long, v / taper) / rad * (1 + .05 * np.sin(np.arctan2(v, u) * 3 + r.random() * 6) + .03 * np.sin(np.arctan2(v, u) * 7 + r.random() * 6)); a[y0:y1, x0:x1] = np.maximum(a[y0:y1, x0:x1], (.45 + .4 * r.random()) * ss(d, 1.05, .8))
    return a
def pool(s, seed, wide=(1, 1), arms=5):
    r = np.random.default_rng(seed); x, y = grid(s, s); x = (x - .5) * 2; y = (y - .5) * 2; f = np.zeros((s, s), 'f4')
    blobs = [(0, 0, .42)] + [(math.cos(a) * d * wide[0], math.sin(a) * d * wide[1], q) for a, d, q in zip(r.random(arms) * 6.28, .25 + r.random(arms) * .33, .14 + r.random(arms) * .16)]
    for bx, by, q in blobs: f += np.exp(-((x - bx) ** 2 / wide[0] ** 2 + (y - by) ** 2 / wide[1] ** 2) / (q * q))
    f += (noise(s, s, 7, seed + 1, 5) - .5) * .75; body = ss(f, .34, .39); depth = .45 + .55 * ss(f, .36, .75)
    rim = ss(f, .33, .37) * ss(f, .46, .38); a = body * depth + rim * .15 * body; thin = ss(f, .20, .34) * ss(noise(s, s, 60, seed + 2, 3), .46, .62) * .32
    n = 70; ang = r.random(n) * 6.28; d = .55 + r.random(n) ** 2 * .4; sp = [((.5 + math.cos(q) * e * .5 * wide[0]) * s, (.5 + math.sin(q) * e * .5 * wide[1]) * s, 1.5 + r.random() ** 3 * 13, q, 1 + r.random() * 1.6) for q, e in zip(ang, d)]
    return np.maximum(np.maximum(a, thin), drops(s, s, sp, seed + 3)) * frame(s, s)
def splash(s, seed):
    """Thrown out of a single spot, all one way."""
    r = np.random.default_rng(seed); sp = []
    for _ in range(420):
        q = -.1 + r.normal() * .42; d = r.random() ** .7 * .92; big = 1.2 + (r.random() ** 4) * 17 * (1.1 - d * .7); sp.append(((.05 + math.cos(q) * d) * s, (.5 + math.sin(q) * d) * s, big, q, 1.1 + d * 3.5 * r.random() / (1 + big / 4)))
    return drops(s, s, sp, seed) * frame(s, s)
def drag(w, h, seed, hands=False):
    """A body pulled along: broad at the start, running out of blood, with the furrows of the heels."""
    x, y = grid(w, h); mid = .5 + .10 * np.sin(x * 5 + seed) + .05 * np.sin(x * 13); v = (y - mid) / (.30 - .10 * x)
    streak = noise(w, h, 90, seed, 4, 26.); patch = noise(w, h, 9, seed + 1, 4, 2.5); left = 1 - x * .75
    a = ss(1 - abs(v), 0, .35) * ss(streak * .95 + patch * .75 + left * .30, .88, 1.22) * (.35 + .5 * left) * (.55 + .45 * ss(streak, .35, .6))
    if hands:  # eight fingers that tried to hold on
        a *= .25
        for s in (-1, 1):
            for k in range(4):
                c = mid + s * .17 + (k - 1.5) * .038 + .010 * np.sin(x * (11 + k) + k); a = np.maximum(a, ss(abs(y - c), .015, .006) * ss(x, .02 + .01 * k, .05 + .01 * k) * ss(noise(w, h, 60, seed + 9 + k, 3, 14.) + (1 - x) * .5, .55, .75) * (.75 - .4 * x))
    return a * frame(w, h, .02) * ss(x + (noise(w, h, 40, seed + 4, 3, 8.) - .5) * .12, .02, .12)
def capsules(w, h, parts):
    x, y = grid(w, h); x = x * w / h; d = np.full((h, w), 9., 'f4')
    for ax, ay, bx, by, ra, rb in parts:
        u = np.clip(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / max((bx - ax) ** 2 + (by - ay) ** 2, 1e-9), 0, 1); d = np.minimum(d, np.hypot(x - ax - u * (bx - ax), y - ay - u * (by - ay)) - (ra + (rb - ra) * u))
    return d
def hand(s, seed, run=0.):
    """Fingers up, 512 points to 26 cm."""
    r = np.random.default_rng(seed); P = [(.42, .72, .42, .62, .10, .095), (.58, .70, .57, .60, .085, .09), (.50, .80, .5, .74, .10, .10)]
    for bx, by, ang, L in ((.36, .50, -.20, .27), (.46, .47, -.05, .31), (.555, .48, .08, .285), (.645, .53, .24, .215)):
        ang += r.normal() * .05; at = 0
        for part in (.38, .27, .27): P.append((bx + math.sin(ang) * L * (at + .02), by - math.cos(ang) * L * (at + .02), bx + math.sin(ang) * L * (at + part - .035), by - math.cos(ang) * L * (at + part - .035), .034, .032)); at += part + .04
    P += [(.32, .68, .22, .60, .045, .038), (.205, .585, .15, .52, .034, .032)]
    d = capsules(s, s, P); n = noise(s, s, 26, seed, 4); a = ss(d + (n - .5) * .055, .012, -.012) * (.42 + .5 * ss(n, .35, .65)) * ss(noise(s, s, 12, seed + 5, 3), .24, .42)
    if run:  # it slid down, or ran
        thread = np.repeat(r.random(s // 7 + 1) ** 3, 7)[:s]; thread = np.convolve(thread, np.hanning(9) / 4, 'same').clip(0, 1); q = a.copy(); low = np.where(a > .3, np.arange(s)[:, None], 0).max(0)
        for c in range(s):
            if low[c]: L = int(thread[c] * s * .30 * run); e = min(s, low[c] + L); q[low[c] - 12:e, c] = np.maximum(q[low[c] - 12:e, c], np.linspace(.75, .35, e - low[c] + 12) * (thread[c] > .12))
        a = np.maximum(a, blur(q, 1.2))
    return a * frame(s, s, .01)
def sole(w, h, seed, tread):
    """A shoe, toe up; the picture is 16 by 32 cm."""
    x, y = grid(w, h); d = capsules(w, h, [(.25, .22, .245, .36, .115, .125), (.245, .36, .265, .56, .115, .078), (.265, .56, .26, .80, .078, .085)]); yy = y; n = noise(w, h, 30, seed, 4)
    line = {0: np.sin(yy * 95 + np.sin(x * 13) * 1.6), 1: np.maximum(np.sin(yy * 70 + x * 40), np.sin(yy * 70 - x * 40)) * 1.1 - .35, 2: np.sin(yy * 62) * .6 + np.sin(x * 55) * .7 + .1}[tread]
    gap = np.where((yy > .555) & (yy < .635), 0, 1); return ss(d + (n - .5) * .02, .008, -.008) * ss(line, -.35, .15) * gap * (.3 + .55 * ss(n, .3, .7)) * ss(noise(w, h, 6, seed + 3, 3), .30, .5)
def atlas():
    A = np.zeros((2048, 4096), 'f4')
    A[:1024, :1024] = pool(1024, 11); A[:1024, 1024:2048] = pool(1024, 29, (1, .72), 6); A[:1024, 2048:3072] = pool(1024, 41, (.8, .95), 4); A[:1024, 3072:] = splash(1024, 5)
    A[1024:1536, :2048] = drag(2048, 512, 3); A[1536:, :2048] = drag(2048, 512, 8, True)
    for i in range(4): A[1024:1536, 2048 + 512 * i:2560 + 512 * i] = hand(512, 60 + i, (0, 0, .8, .95)[i])
    for i in range(3): A[1536:, 2048 + 256 * i:2304 + 256 * i] = sole(256, 512, 80 + i, i)
    r = np.random.default_rng(9); A[1536:, 2816:3840] = drops(1024, 512, [(r.random() * 984 + 20, r.random() * 472 + 20, 1.5 + r.random() ** 4 * 22, r.random() * 6.3, 1 + r.random() * .6) for _ in range(150)], 9) * frame(1024, 512)
    return A
if __name__ == '__main__':
    A = atlas(); im = Image.fromarray((A.clip(0, 1) * 255).astype('u1')); im.convert('RGB').save(sys.argv[1], quality=82, method=6)

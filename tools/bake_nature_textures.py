"""Paint the alpha-cut foliage atlas and derive normal maps for the ground and rock.

Run with python3, numpy, pillow and scipy. Everything is generated here or taken
from the bundled textures. Atlas cells (2048 px, v down):
  0,0 fir bough   .5,0 fir bough, sparse
  0,.5 grass tuft  .5,.5 dead bracken
"""
from pathlib import Path
import math
import random
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter

ROOT = Path(__file__).resolve().parents[1] / 'assets'
OUT = ROOT / 'nature'
OUT.mkdir(exist_ok=True)
S = 2048
C = S // 2


def shade(color, amount):
    return tuple(max(0, min(255, int(c * amount))) for c in color) + (255,)


def fir_branch(seed, density):
    """A flat bough seen from above: stem at the bottom centre, tip at the top.

    Every shoot carries fine needles in three layers, dark ones beneath and
    greyer young ones on top.
    """
    r = random.Random(seed)
    K = 2
    w0 = C * K
    img = Image.new('RGBA', (w0, w0), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    greens = ((58, 74, 50), (50, 68, 48), (68, 80, 56), (62, 70, 48), (74, 84, 62))
    shoots = []

    def shoot(x, y, a, length, depth, bare=0):
        steps = max(6, int(length / 34))
        path = [(x, y, a)]
        aim, bend = a, 0 if depth == 2 else r.uniform(-.02, .02)
        for i in range(steps):
            a += bend + r.uniform(-.04, .04) + ((aim - a) * .25 if depth == 2 else 0)
            x, y = x + math.cos(a) * length / steps, y + math.sin(a) * length / steps
            path.append((x, y, a))
        shoots.append((depth, path, length, bare))
        if depth:
            gap = 3 if depth == 2 else 4
            for i in range(2 if depth == 2 else 1, steps, gap):
                f = i / steps
                for side in (-1, 1):
                    if r.random() > density:
                        continue
                    size = (.52 if depth == 2 else .42) * (1 - f) ** .8 * (.45 + .55 * min(1, f * 5)) + .07
                    px, py, pa = path[i]
                    shoot(px, py, pa + side * r.uniform(.60, .88), length * size * r.uniform(.7, 1.1), depth - 1)

    shoot(w0 / 2, w0 - 12, -math.pi / 2, w0 * .90, 2, .10)
    for depth, path, length, bare in shoots:
        d.line([p[:2] for p in path], fill=shade((66, 53, 42), .85), width=(26, 15, 6)[2 - depth])
    for layer, (tone, spread, long) in enumerate(((.52, 1.0, 1.0), (.86, .78, .95), (1.20, .42, .78))):
        for depth, path, length, bare in sorted(shoots, key=lambda q: -q[0]):
            green = r.choice(greens)
            for i in range(len(path) - 1):
                f = i / (len(path) - 1)
                if f < bare:
                    continue
                (x0, y0, a), (x1, y1, _) = path[i], path[i + 1]
                n = max(3, int(math.hypot(x1 - x0, y1 - y0) / (5.2, 5.6, 8.5)[layer]))
                for k in range(n):
                    t = (k + r.random()) / n
                    for side in (-1, 1):
                        b = a + side * r.uniform(.45, 1.15) * spread
                        l = 40 * long * r.uniform(.65, 1.1) * (1 - .30 * f)
                        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
                        mx, my = x + math.cos(b) * l * .6, y + math.sin(b) * l * .6
                        c = b - side * .22
                        color = shade(green, tone * r.uniform(.72, 1.22) * (.80 + .25 * f))
                        d.line([(x, y), (mx, my)], fill=color, width=5)
                        d.line([(mx, my), (mx + math.cos(c) * l * .4, my + math.sin(c) * l * .4)], fill=color, width=3)
    return img.resize((C, C), Image.LANCZOS)


def grass(seed):
    """Autumn mountain grass: many fine bent blades, straw among the green."""
    r = random.Random(seed)
    K = 2
    img = Image.new('RGBA', (C * K, C * K), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    w0 = C * K
    for i in range(520):
        x = w0 / 2 + r.gauss(0, w0 * .15)
        lean = (x - w0 / 2) / w0 * 1.5 + r.gauss(0, .30)
        far = i / 520
        h = w0 * r.uniform(.22, .93) * (1 - min(.55, abs(lean) * .5)) * (1.05 - .35 * far)
        base = r.choice(((82, 86, 52), (118, 108, 74), (70, 80, 48), (138, 124, 90), (58, 70, 42), (96, 92, 58)))
        kink, n = r.uniform(.2, 1.4), 14
        pts = [(x + lean * h * t * t * (.7 + kink * t * .5), w0 - h * (t - .22 * kink * t ** 3 * abs(lean) * 1.6)) for t in np.linspace(0, 1, n + 1)]
        w = r.uniform(5, 13)
        for k in range(n):
            tone = (.44 + .72 * (k / n) ** .8) * (.70 + .34 * far) * r.uniform(.96, 1.04)
            d.line([pts[k], pts[k + 1]], fill=shade(base, tone), width=max(2, int(w * (1 - k / (n + .6)))))
    return img.resize((C, C), Image.LANCZOS)


def bracken(seed):
    r = random.Random(seed)
    img = Image.new('RGBA', (C, C), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for i in range(9):
        lean = -1.05 + i * .26 + r.uniform(-.08, .08)
        h = C * r.uniform(.6, .9)
        color = r.choice(((104, 76, 50), (88, 70, 48), (120, 92, 60), (76, 74, 48)))
        x, y, a = C / 2 + lean * 18, C - 4, -math.pi / 2 + lean * .55
        n = 26
        for k in range(n):
            a += lean * .028
            nx, ny = x + math.cos(a) * h / n, y + math.sin(a) * h / n
            d.line([x, y, nx, ny], fill=shade(color, .7), width=max(2, 7 - k // 5))
            l = h * .20 * math.sin(math.pi * min(1, (k + 3) / (n + 2))) ** .8
            if k > 4:
                for side in (-1, 1):
                    b = a + side * 1.15
                    for m in range(9):
                        t, u = m / 9, (m + 1) / 9
                        p = (nx + math.cos(b) * l * t, ny + math.sin(b) * l * t + 12 * t * t)
                        q = (nx + math.cos(b) * l * u, ny + math.sin(b) * l * u + 12 * u * u)
                        tone = shade(color, r.uniform(.6, 1.15))
                        d.line([p, q], fill=tone, width=max(2, int(7 * (1 - t))))
                        for z in (-1, 1):
                            e = b + z * 1.0
                            d.line([p, (p[0] + math.cos(e) * 15 * (1 - t), p[1] + math.sin(e) * 15 * (1 - t))], fill=tone, width=4)
            x, y = nx, ny
    return img


atlas = Image.new('RGBA', (S, S), (0, 0, 0, 0))
for cell, image in (((0, 0), fir_branch(4, .94)), ((C, 0), fir_branch(11, .8)), ((0, C), grass(3)), ((C, C), bracken(8))):
    atlas.paste(image, cell)
pixels = np.asarray(atlas).copy()
# Bleed color under the transparent area so mipmaps do not get dark fringes.
empty = pixels[..., 3] < 100
nearest = distance_transform_edt(empty, return_distances=False, return_indices=True)
pixels[..., :3] = pixels[..., :3][tuple(nearest)]
Image.fromarray(pixels).save(OUT / 'foliage.webp', quality=88, alpha_quality=90, exact=True)


def normal_map(source, target, strength, fine):
    """Height from brightness at several scales; blue holds up, alpha is unused."""
    grey = np.asarray(Image.open(source).convert('L').resize((1024, 1024))).astype(np.float32) / 255
    height = sum(w * (gaussian_filter(grey, s, mode='wrap') - gaussian_filter(grey, s * 6, mode='wrap'))
                 for s, w in ((.8, fine), (2.2, 1), (6, 1.8)))
    dx = (np.roll(height, 1, 1) - np.roll(height, -1, 1)) * strength
    dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * strength
    n = np.dstack([dx, dy, np.ones_like(dx)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).save(target, quality=90)


normal_map(ROOT / 'polyhaven/ground04_diff_1k.jpg', OUT / 'ground_nor.jpg', 9, .8)
normal_map(ROOT / 'wet_rock.jpg', OUT / 'rock_nor.jpg', 12, .5)
normal_map(ROOT / 'alpine_ground.jpg', OUT / 'meadow_nor.jpg', 9, .6)

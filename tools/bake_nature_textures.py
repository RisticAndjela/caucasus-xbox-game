"""Paint the alpha-cut foliage atlas and derive normal maps for the ground and rock.

Run with python3, numpy, pillow and scipy. Everything is generated here or taken
from the bundled CC0 Poly Haven textures. Atlas cells (1024 px, v down):
  0,0 fir branch   .5,0 fir branch, sparse
  0,.5 grass tuft  .5,.5 dead bracken
"""
from pathlib import Path
import math
import random
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, distance_transform_edt

ROOT = Path(__file__).resolve().parents[1] / 'assets'
OUT = ROOT / 'nature'
OUT.mkdir(exist_ok=True)
S = 2048  # painted at twice the final size
C = S // 2


def shade(color, amount):
    return tuple(max(0, min(255, int(c * amount))) for c in color) + (255,)


def fir_branch(seed, density):
    """A flat spray seen from above: stem at the bottom centre, tip at the top."""
    r = random.Random(seed)
    img = Image.new('RGBA', (C, C), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    def needles(x0, y0, x1, y1, length, green):
        n = max(3, int(math.hypot(x1 - x0, y1 - y0) / 3.2 * density))
        a = math.atan2(y1 - y0, x1 - x0)
        for i in range(n):
            t = i / n
            x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            for side in (-1, 1):
                if r.random() < .12:
                    continue
                b = a + side * r.uniform(.5, 1.05)
                l = length * r.uniform(.65, 1.1) * (1 - .35 * t)
                d.line([x, y, x + math.cos(b) * l, y + math.sin(b) * l],
                       fill=shade(green, r.uniform(.55, 1.35)), width=r.choice((3, 3, 4)))

    def twig(x, y, a, length, depth):
        steps = max(3, int(length / 26))
        px, py = x, y
        green = r.choice(((62, 78, 52), (54, 72, 52), (74, 84, 56), (70, 72, 48)))
        for i in range(steps):
            a += r.uniform(-.07, .07)
            nx, ny = px + math.cos(a) * length / steps, py + math.sin(a) * length / steps
            f = i / steps
            if depth and i > 0 and i % (2 if depth == 2 else 3) == 0:
                for side in (-1, 1):
                    if r.random() < .93:
                        twig(nx, ny, a + side * r.uniform(.62, .95), length * ((.40 if depth == 2 else .34) - .24 * f) * r.uniform(.7, 1.1), depth - 1)
            needles(px, py, nx, ny, 25 if depth else 23, green)
            d.line([px, py, nx, ny], fill=shade((74, 60, 46), r.uniform(.7, 1.1)), width=max(3, int((9 if depth else 5) * (1 - f))))
            px, py = nx, ny

    twig(C / 2, C - 6, -math.pi / 2, C * .86, 2)
    return img


def grass(seed):
    r = random.Random(seed)
    img = Image.new('RGBA', (C, C), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for i in range(210):
        x = C / 2 + r.gauss(0, C * .13)
        lean = (x - C / 2) / C * 1.3 + r.gauss(0, .24)
        h = C * r.uniform(.35, .94) * (1 - min(.5, abs(lean) * .45))
        base = r.choice(((92, 92, 62), (112, 104, 72), (78, 86, 58), (126, 114, 84), (66, 76, 52)))
        pts = [(x + lean * h * t * t * .85, C - h * t * (1 - .10 * t * abs(lean))) for t in np.linspace(0, 1, 9)]
        w = r.uniform(5, 10)
        for k in range(8):
            d.line([pts[k], pts[k + 1]], fill=shade(base, (.42 + .75 * k / 8) * r.uniform(.92, 1.05)), width=max(2, int(w * (1 - k / 8.5))))
    return img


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
for cell, image in (((0, 0), fir_branch(4, 1)), ((C, 0), fir_branch(11, .72)), ((0, C), grass(3)), ((C, C), bracken(8))):
    atlas.paste(image, cell)
atlas = atlas.resize((1024, 1024), Image.LANCZOS)
pixels = np.asarray(atlas).copy()
# Bleed color under the transparent area so mipmaps do not get dark fringes.
empty = pixels[..., 3] < 100
nearest = distance_transform_edt(empty, return_distances=False, return_indices=True)
pixels[..., :3] = pixels[..., :3][tuple(nearest)]
Image.fromarray(pixels).quantize(256, method=Image.Quantize.FASTOCTREE).save(OUT / 'foliage.png')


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
normal_map(ROOT / 'polyhaven/rock_face_03_diff_1k.jpg', OUT / 'rock_nor.jpg', 11, .7)

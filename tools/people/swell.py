"""Height out of a normal map, so that relief can stand on the outline of a close body.

    python swell.py <actor folder>      (reads normal.jpg, writes swell.jpg)
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

folder = Path(sys.argv[1])
a = np.asarray(Image.open(folder / 'normal.jpg').convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(float) / 127.5 - 1
z = np.maximum(a[..., 2], .25)
fy, fx = np.meshgrid(np.fft.fftfreq(1024), np.fft.fftfreq(1024), indexing='ij')
f2 = fx ** 2 + fy ** 2; f2[0, 0] = 1
# rows run down the picture; the turn that fits both slopes to one surface is the right one
best = None
for turn in (1, -1):
    X, Y = np.fft.fft2(-a[..., 0] / z), np.fft.fft2(turn * a[..., 1] / z)
    H = (-1j * fx * X - 1j * fy * Y) / (2 * np.pi * f2)
    miss = (np.abs(X - 2j * np.pi * fx * H) ** 2 + np.abs(Y - 2j * np.pi * fy * H) ** 2).sum()
    if best is None or miss < best[0]: best = miss, H, turn
r = np.sqrt(f2)
band = (1 - np.exp(-(r / .006) ** 2)) * np.exp(-(r / .10) ** 2)  # no slow drift, no grain finer than the corners
h = np.fft.ifft2(best[1] * band).real
s = np.percentile(np.abs(h), 99)
print('turn', best[2], 'height', s)
Image.fromarray((np.clip(h / s / 2 + .5, 0, 1) * 255).astype('u1')).save(folder / 'swell.jpg', quality=90)

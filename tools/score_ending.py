"""Sound for the film at the end, then the finished video.

Usage: python3 tools/score_ending.py FRAMES_FOLDER [RECORDINGS_FOLDER] [--sound-only]
The frames come from tools/film_ending.mjs, the clock from src/film.js. Everything heard
is a real recording or finished music, all CC0 from Freesound (see ASSET_SOURCES.md):
some fetched here, the rest already cut for the game in assets/sounds. Nothing is
synthesized. Needs NumPy, Node.js and ffmpeg.
"""
import json
import subprocess
import sys
import urllib.request
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/ending"
WORDS = [a for a in sys.argv[1:] if not a.startswith("--")]
FRAMES = Path(WORDS[0])
FOLDER = Path(WORDS[1]) if len(WORDS) > 1 else FRAMES / "recordings"
# Freesound number: its author's number, needed for the address of the preview.
AUTHORS = {448216: 6900479, 507741: 6900479, 382648: 4297074, 450847: 612689, 469613: 300738, 84359: 57789, 384362: 984733}
read = "import('./src/film.js').then(async f=>console.log(JSON.stringify([f.SCENES,(await import('./src/sound-list.js')).SOUND_LIST])))"
SCENES, TAKES = json.loads(subprocess.run(["node", "-e", read], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
AT, LENGTH = {}, 0.0
for name, seconds in SCENES:
    AT[name] = LENGTH
    LENGTH += seconds
RATE = 48000
N = int(RATE * LENGTH)
t = np.arange(N) / RATE
rng = np.random.default_rng(8)
kept = {}


def decode(path, effects="anull"):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-af", effects, "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2).astype(float)


def load(number, effects="anull"):
    path = FOLDER / f"{number}.mp3"
    if not path.exists():
        FOLDER.mkdir(parents=True, exist_ok=True)
        url = f"https://cdn.freesound.org/previews/{number // 1000}/{number}_{AUTHORS[number]}-hq.mp3"
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})) as r:
            path.write_bytes(r.read())
    return decode(path, effects)


def game(name, take=0):
    """One take of a sound the game already has, or its whole loop."""
    if name not in kept:
        kept[name] = decode(ROOT / f"assets/sounds/{name}.mp3")
    entry = TAKES[name]
    start, seconds = (entry["loop"][0], entry["loop"][1] - entry["loop"][0]) if "loop" in entry else entry["takes"][take]
    return kept[name][int(start * RATE) : int((start + seconds) * RATE)]


def cut(x, start, seconds, fade_in=0.01, fade_out=0.05):
    x = x[int(start * RATE) : int((start + seconds) * RATE)].copy()
    a, b = min(len(x), max(1, int(fade_in * RATE))), min(len(x), max(1, int(fade_out * RATE)))
    x[:a] *= np.linspace(0, 1, a)[:, None]
    x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x


def round_and_round(x, seconds, fade_in=0.5, fade_out=0.5):
    """A loop for as long as it is needed, its ends laid over each other."""
    lap, need = int(0.4 * RATE), int(seconds * RATE)
    out = x.copy()
    while len(out) < need:
        k = np.linspace(0, 1, lap)[:, None]
        out = np.concatenate([out[:-lap], out[-lap:] * np.sqrt(1 - k) + x[:lap] * np.sqrt(k), x[lap:]])
    return cut(out, 0, seconds, fade_in, fade_out)


def level(x, db):
    """Sets how loud the loud half of a recording is."""
    blocks = x[: len(x) // 2400 * 2400].reshape(-1, 2400, 2) if len(x) >= 2400 else x[None]
    power = np.sort((blocks**2).mean(axis=(1, 2)))
    return x * 10 ** (db / 20) / np.sqrt(power[len(power) // 2 :].mean() + 1e-12)


def speed(x, rate):
    at = np.arange(0, len(x) - 1, rate)
    return np.stack([np.interp(at, np.arange(len(x)), x[:, c]) for c in (0, 1)], axis=1)


def pan(x, side):
    return x * np.array([min(1, 1 - side), min(1, 1 + side)])


def put(track, at, x):
    i = int(at * RATE)
    part = x[: max(0, N - i)]
    track[i : i + len(part)] += part


def ride(*points):
    """Volume over time, in decibels."""
    return 10 ** (np.interp(t, [p[0] for p in points], [p[1] for p in points]) / 20)[:, None]


def hall(x, seconds, wet):
    """The valley, answering a little."""
    k = np.arange(int(seconds * RATE)) / RATE
    tail = np.random.default_rng(3).normal(size=(len(k), 2)) * np.exp(-k * 6.9 / seconds)[:, None]
    tail[: int(0.02 * RATE)] = 0
    size = 1 << int(np.ceil(np.log2(len(x) + len(tail))))
    f = np.fft.rfftfreq(size, 1 / RATE)
    shape = (1 / (1 + (f / 3000) ** 2) * (f / (f + 180)))[:, None]
    out = np.fft.irfft(np.fft.rfft(x, size, axis=0) * np.fft.rfft(tail, size, axis=0) * shape, size, axis=0)[: len(x)]
    return x + out * wet * np.sqrt((x**2).mean() / ((out**2).mean() + 1e-15))


# --- The air of every place -----------------------------------------------------
air, near = np.zeros((N, 2)), np.zeros((N, 2))
wind, night = game("wind"), game("night")


def under(sound, first, last, db, more=0.0):
    """One air from the start of a scene to the end of another."""
    begins, ends = AT[first], AT[last] + dict(map(tuple, SCENES))[last] + more
    put(air, max(0, begins - 0.3), level(round_and_round(sound, ends - max(0, begins - 0.3), 0.4, 0.4), db))


under(night, "sky", "sky", -33)
under(wind, "wreck", "scale", -29)
under(wind, "supper", "supper", -41)
under(wind, "tower", "tower", -34)
under(night, "second", "second", -33)
under(wind, "welcome", "welcome", -42)
under(wind, "window", "window", -30)
under(night, "graves", "autumns", -34)
under(wind, "jackets", "jackets", -28)
under(night, "warning", "everybody", -35)
under(wind, "again", "again", -31)
under(night, "listen", "listen", -34)

# --- What happens ---------------------------------------------------------------
a = AT["sky"]
put(near, a, level(round_and_round(game("engine"), 4.6, 1.6, 0.6), -22) * np.linspace(0.6, 1, int(4.6 * RATE))[:, None])
put(near, a + 4.0, level(cut(game("engine_dies"), 0, 4.0, 0.5, 0.5), -21))

a = AT["wreck"]
for i in range(11):
    put(near, a + 0.3 + i * 0.66, pan(level(game("step_snow", i % 8), -33 + min(6, i * 0.7)), 0.35 - i * 0.04))
put(near, a + 1.0, level(cut(game("groan", 1), 0, 5.6, 0.8, 1.5), -37))
put(near, a + 4.5, pan(level(cut(game("gasp"), 0, 2.6, 0.05, 0.8), -33), -0.2))

a = AT["sledge"]
put(near, a, pan(level(cut(load(450847, "highpass=f=90"), 0.2, 7.0, 0.5, 0.6), -25), 0.15))
for i in range(10):
    put(near, a + 0.2 + i * 0.66, pan(level(game("step_snow", (i * 3) % 8), -30), -0.3 if i % 2 else 0.0))

a = AT["scale"]
put(near, a + 1.6, level(cut(game("groan", 0), 1.0, 3.6, 0.4, 1.4), -34))
put(near, a + 4.6, level(game("grip"), -32))

# The plates are put down one after another. Then nobody moves, and the candles go.
plates = load(382648, "highpass=f=140")
a = AT["supper"]
for at, start, side, db in ((0.7, 8.25, -0.4, -31), (1.5, 10.25, 0.3, -32), (2.4, 11.75, 0.0, -31), (3.5, 3.25, 0.5, -34), (5.0, 26.0, -0.2, -31)):
    put(near, a + at, pan(level(cut(plates, start, 0.95, 0.03, 0.3), db), side))
put(near, a + 7.55, pan(level(cut(game("breath_near", 2), 0, 0.7, 0.1, 0.35), -34), 0.3))
put(near, a + 8.55, pan(level(cut(game("breath_near", 2), 0, 0.7, 0.1, 0.35), -32), -0.3))

a = AT["spring"]
put(near, a, level(cut(load(469613, "highpass=f=200"), 52, 5.0, 0.15, 0.7), -26))
put(near, a, level(cut(load(84359, "highpass=f=200"), 8, 5.0, 0.15, 0.7), -29))

# The horn of the tower. In the game it is the first thing that calls him.
a = AT["tower"]
put(near, a + 0.6, level(cut(game("horn", 1), 0, 8.2, 0.3, 1.6), -24))
put(near, a + 1.8, pan(level(game("wings", 0), -35), -0.5))
put(near, a + 5.9, pan(level(game("wings", 3), -37), 0.5))

a = AT["fall"]
put(near, a, level(round_and_round(game("fall"), 5.95, 0.3, 0.02), -19))

a = AT["second"]
put(near, a, level(cut(game("bones", 1), 0.1, 1.3, 0.005, 0.5), -27))
put(near, a + 1.6, level(cut(game("gasp"), 0, 3.3, 0.02, 0.6), -27))

a = AT["welcome"]
for at, start, side, db in ((1.1, 21.25, 0.4, -31), (2.6, 15.75, -0.1, -34), (4.2, 28.0, 0.3, -31), (6.6, 41.0, 0.1, -32)):
    put(near, a + at, pan(level(cut(plates, start, 0.95, 0.03, 0.3), db), side))
put(near, a + 5.0, level(cut(game("chew", 1), 0, 1.6, 0.05, 0.3), -34))
put(near, a + 6.9, level(cut(game("chew", 3), 0, 1.4, 0.05, 0.3), -32))

# Each time the dark passes over the window, something in him has moved.
a = AT["window"]
for i, at in enumerate((3.4, 6.4, 9.2)):
    put(near, a + at - 0.12, level(cut(game("bones", i), 0, 1.0, 0.01, 0.4), -28 + i * 2))
put(near, a + 1.0, level(cut(game("breathing", 0), 0, 2.4, 0.2, 0.3), -34))
put(near, a + 4.1, level(cut(game("breathing", 1), 0, 2.2, 0.2, 0.3), -31))
put(near, a + 7.0, level(cut(speed(game("breathing", 1), 0.78), 0, 2.1, 0.2, 0.3), -29))
put(near, a + 9.9, level(cut(game("breath_near", 1), 0, 2.8, 0.2, 0.5), -27))

a = AT["graves"]
earth = load(384362, "highpass=f=70")
for at, start in ((0.35, 7.75), (2.15, 11.75), (4.1, 23.5)):
    put(near, a + at, pan(level(cut(earth, start, 1.2, 0.03, 0.4), -28), 0.15))

# A bell for every one of them.
a = AT["autumns"]
CUTS = (0.0, 3.6, 6.4, 8.5, 10.1, 11.3, 12.3)
for i, at in enumerate(CUTS[:6]):
    put(near, a + at + 0.05, level(speed(game("bell"), 0.72), -23 + i * 0.5))
    if i:
        put(near, a + at + 0.02, level(cut(game("bones", i % 5), 0, 0.8, 0.005, 0.4), -33 + i))

a = AT["jackets"]
put(near, a, level(cut(game("gust", 1), 0, 4.4, 0.4, 1.0), -27))
put(near, a + 1.4, pan(level(cut(game("groan", 2), 0, 2.6, 0.5, 1.0), -38), 0.4))

# In the black fog there is no weather, only what is in it.
a = AT["fog"]
put(near, a + 0.4, level(cut(game("whisper", 0), 0, 5.0, 1.5, 0.3), -33))
put(near, a + 2.6, level(cut(speed(game("breath_near", 0), 0.7), 0, 3.3, 1.2, 0.15), -26))

a = AT["warning"]
put(near, a + 0.6, pan(level(cut(game("breath_near", 1), 0, 3.8, 0.3, 0.5), -27), -0.35))
put(near, a + 6.25, pan(level(game("roar", 1), -15), -0.2))

a = AT["remembers"]
for i in range(6):
    put(near, a + 0.5 + i * 1.0, level(game("heart"), -29))
put(near, a + 1.2, pan(level(cut(game("breath_near", 3), 0, 4.2, 0.4, 0.8), -31), 0.3))

a = AT["eighth"]
put(near, a + 0.4, level(cut(game("breathing", 2), 0, 2.3, 0.2, 0.3), -33))
put(near, a + 4.6, level(cut(game("breathing", 3), 0, 2.3, 0.2, 0.3), -32))

a = AT["everybody"]
for i, (at, side) in enumerate(((1.0, -0.6), (2.7, 0.5), (4.4, -0.2), (6.2, 0.6))):
    put(near, a + at, pan(level(cut(speed(game("breath_near", i % 4), 0.9), 0, 2.5, 0.4, 0.8), -36), side))
put(near, a + 3.6, pan(level(cut(plates, 8.25, 0.95, 0.03, 0.3), -35), 0.5))

a = AT["again"]
put(near, a + 3.4, level(cut(game("horn", 0), 0, 3.6, 0.5, 0.8), -29))

# It is heard long before it is seen, and then there is nothing.
a = AT["listen"]
put(near, a + 0.6, level(round_and_round(game("engine"), 7.95, 1.5, 0.01), -17) * 10 ** (np.interp(np.arange(int(7.95 * RATE)) / RATE, (0, 3, 6, 7.95), (-26, -14, -3, 0)) / 20)[:, None])
put(near, a + 2.4, pan(level(cut(game("sniff", 3), 0, 2.6, 0.2, 0.6), -32), -0.4))

# --- The music --------------------------------------------------------------------
# One slow piece for him, a harder one for what they became; a woman hums in the kitchen.
quiet, hard = load(448216, "highpass=f=35"), load(507741, "highpass=f=35")
music = np.zeros((N, 2))
put(music, 9.0, level(cut(quiet, 0, AT["supper"], 2, 1.2), -23))
S, W, G, F, E, L = AT["spring"], AT["window"], AT["graves"], AT["fog"], AT["eighth"], AT["listen"]
put(music, AT["fall"] - 1.5, level(cut(hard, 0, 7.4, 1.5, 0.04), -25))
put(music, W, level(cut(quiet, 30, G - W + 6, 2.5, 2.0), -24))
storm = level(cut(hard, 84 - (F - 5.5 - AT["autumns"]) - 1.0, F - 5.5 - AT["autumns"] + 1.0, 3.5, 0.02), -18)
put(music, AT["autumns"] - 1.0, storm)
put(music, F + 0.5, level(cut(hard, 96, AT["warning"] + 6.2 - F - 0.5, 4.0, 0.03), -26))
put(music, E - 1.0, level(cut(quiet, 46, AT["again"] + 5.5 - E + 1.0, 3.0, 4.5), -21))
music *= ride((0, 0), (AT["autumns"], -7), (AT["autumns"] + 3.6, -6), (AT["autumns"] + 8.5, -2), (AT["autumns"] + 13.4, 1), (F, 0), (LENGTH, 0))
hum = np.zeros((N, 2))
put(hum, S + 0.7, pan(level(cut(game("hum", 1), 0, 3.4, 0.3, 0.5), -33), -0.3))
put(hum, AT["welcome"] + 0.7, pan(level(cut(game("hum", 0), 0, 7.3, 0.4, 0.8), -27), -0.35))
put(hum, AT["everybody"] + 5.6, pan(level(cut(game("hum", 2), 0, 3.5, 0.4, 0.8), -33), -0.4))

mix = air + hall(near, 1.8, 0.22) + music + hall(hum, 1.2, 0.18)
# At the very end everything stops at once.
stop = AT["listen"] + 8.55
mix *= np.interp(t, (0, 0.05, stop, stop + 0.03, LENGTH), (0, 1, 1, 0, 0))[:, None]

sound = FRAMES / "sound.wav"
with wave.open(str(sound), "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(RATE)
    f.writeframes((np.clip(mix * 1.25, -1, 1) * 32767).astype("<i2").tobytes())
if "--sound-only" in sys.argv:
    sys.exit()
OUT.mkdir(parents=True, exist_ok=True)
subprocess.run(
    ["ffmpeg", "-y", "-v", "error", "-framerate", "24", "-i", str(FRAMES / "%04d.jpg"), "-i", str(sound), "-af", "acompressor=threshold=-16dB:ratio=2.2:attack=12:release=220:makeup=1.7,alimiter=limit=0.89:level=false", "-c:v", "libvpx-vp9", "-crf", "34", "-b:v", "0", "-row-mt", "1", "-tile-columns", "2", "-cpu-used", "4", "-threads", "8", "-g", "96", "-pix_fmt", "yuv420p", "-c:a", "libopus", "-b:a", "128k", "-shortest", str(OUT / "film.webm")],
    check=True,
)

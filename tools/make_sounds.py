"""Cuts the game's sounds from real CC0 recordings on Freesound.

Usage: python3 tools/make_sounds.py RECORDINGS_FOLDER [name ...]
Writes assets/sounds/<name>.mp3 and src/sound-list.js. Missing recordings are
fetched into the folder. Every sound has several takes in one file, brought to
the same loudness; src/audio.js decides how loud each is heard. Needs NumPy and
ffmpeg. Titles and authors are in ASSET_SOURCES.md.
"""
import json
import subprocess
import sys
import urllib.request
from pathlib import Path

import numpy as np

RATE, PAD, LOUD = 44100, 0.08, -17
ROOT = Path(__file__).resolve().parent.parent
FOLDER = Path(sys.argv[1])
# Freesound number: its author's number, needed for the address of the preview.
AUTHORS = {353799: 5337613, 218305: 1480854, 613849: 9250976, 208103: 2943165, 459970: 6253486, 396055: 1106446, 554307: 10081166, 234335: 3227813, 369294: 6790631, 261464: 1560047, 20208: 98509, 170454: 2840087, 537883: 11785387, 398908: 5411212, 391552: 3268195, 276577: 3411936, 234236: 3646900, 234237: 3646900, 215140: 2734595, 574752: 6970469, 249716: 1432235, 151219: 140737, 816688: 11764891, 513341: 992150, 475488: 7009965, 336660: 1738686, 336888: 5817955, 346267: 470543, 119833: 1990690, 238555: 1641349, 481151: 6142149, 223368: 152878, 263595: 4946670, 259542: 2316086, 256603: 2276808, 319229: 3443504, 569536: 12816528, 569539: 12816528, 569542: 12816528, 446753: 1790434, 399656: 2341984, 678435: 801011, 150174: 229898, 459981: 6253486, 475376: 9749402, 454259: 612689, 337700: 4004161, 50750: 179538, 193811: 2000738, 175944: 2007241, 437863: 2524442, 479520: 2524442, 806650: 2520418, 515295: 9159316, 188204: 1480854, 485145: 9961300, 466329: 8893942, 450783: 612689, 248236: 4056007, 832998: 9524907, 718116: 12458758}
# name: takes as (recording, start, seconds), then the filter and speed they get.
TAKES = {
    "step_dirt": ([(353799, s, 0.55) for s in (0.28, 1.28, 2.24, 3.16, 4.14, 5.10)], "highpass=f=60", 1),
    "step_leaves": ([(218305, s, n) for s, n in ((1.22, 0.4), (1.92, 0.45), (6.14, 0.6), (9.62, 0.6), (11.06, 0.55), (12.32, 0.45))], "highpass=f=120", 1),
    "step_snow": ([(613849, s, 0.6) for s in (0.0, 0.98, 1.88, 2.74, 3.64, 4.48, 5.48, 6.36)], "highpass=f=60", 1),
    "step_stone": ([(208103, s, 0.4) for s in (0.05, 0.59, 1.15, 2.79, 3.89, 5.05, 6.13, 6.67)], "highpass=f=60", 1),
    "steps_above": ([(459970, 0, 5.2), (459970, 5.44, 5.2)], "highpass=f=40", 0.92),
    "bare_step": ([(396055, s, n) for s, n in ((7.78, 0.5), (31.34, 0.55), (32.46, 0.34), (32.84, 0.44), (33.36, 0.4))], "highpass=f=70", 1),
    "breathing": ([(554307, s, n) for s, n in ((0.04, 2.5), (7.70, 2.9), (12.58, 2.35), (15.0, 2.4))], "highpass=f=120", 1),
    "gasp": ([(234335, 0.86, 3.3)], "highpass=f=140", 0.96),
    "breath_near": ([(369294, s, n) for s, n in ((2.95, 4.3), (7.52, 4.2), (13.78, 2.4), (16.6, 4.2))], "highpass=f=120", 0.94),
    "sniff": ([(261464, s, n) for s, n in ((0.08, 0.85), (1.02, 0.7), (2.0, 2.1), (4.34, 3.6), (8.06, 1.9))], "highpass=f=120", 0.85),
    "growl": ([(20208, 1.5, 2.9), (20208, 4.35, 2.8), (170454, 0.82, 2.7), (170454, 6.08, 1.9)], "highpass=f=40", 0.9),
    "growl_close": ([(170454, 8.40, 1.5), (170454, 10.42, 1.2), (276577, 1.32, 3.6)], "highpass=f=40", 0.9),
    "roar": ([(537883, 0.03, 1.7), (398908, 1.48, 2.7), (391552, 17.74, 1.95), (391552, 64.1, 2.1)], "highpass=f=45", 0.92),
    "tear": ([(234236, 19.80, 2.7), (234236, 15.68, 2.4)], "highpass=f=80", 1),
    "bones": ([(215140, 0.15, 0.8), (215140, 2.0, 1.4), (574752, 0.3, 1.15), (574752, 3.55, 1.3), (574752, 7.0, 0.95)], "highpass=f=60,lowpass=f=6000", 0.8),
    "chew": ([(234237, s, n) for s, n in ((0.14, 1.6), (1.8, 1.55), (5.14, 1.6), (6.8, 1.4), (10.3, 1.75))], "highpass=f=80,lowpass=f=7000", 0.92),
    "heart": ([(249716, 0, 0.72)], "lowpass=f=700", 1),
    "clap": ([(151219, s, 0.3) for s in (0.50, 1.14, 1.36, 2.12, 2.44)], "highpass=f=200", 1),
    "hum": ([(816688, 0.25, 7.1), (816688, 12.58, 3.3), (816688, 19.65, 3.4)], "highpass=f=130", 0.97),
    "whisper": ([(193811, 0.74, 5.1), (193811, 5.84, 5.2), (175944, 13.95, 2.0), (175944, 1.95, 2.6)], "highpass=f=250", 0.95),
    "wardrobe": ([(513341, 0.3, 1.75), (513341, 7.66, 1.05), (475488, 4.7, 0.95)], "highpass=f=60", 1),
    "wardrobe_torn": ([(513341, 10.2, 0.85)], "highpass=f=45", 0.88),
    "hatch": ([(336660, 4.3, 3.3), (336660, 8.45, 3.7)], "highpass=f=45", 0.95),
    "plane_door": ([(336888, 0.08, 4.2)], "highpass=f=35", 0.85),
    "groan": ([(346267, 18.35, 1.6), (346267, 1.3, 1.7), (346267, 31.7, 1.6)], "highpass=f=90", 0.26),
    "knock": ([(119833, 0.3, 0.8), (119833, 1.42, 0.95)], "highpass=f=40", 0.92),
    "wings": ([(238555, s, 1.35) for s in (4.48, 8.94, 14.72, 20.58, 25.26, 27.28)], "highpass=f=110", 1),
    "bell": ([(481151, 0, 0.98)], "highpass=f=300", 0.78),
    "horn": ([(223368, 0.1, 5.5), (223368, 38.34, 6.5)], "highpass=f=80,lowpass=f=2600", 0.62),
    "swing": ([(263595, s, 0.3) for s in (0.01, 0.51, 1.04, 1.52)], "highpass=f=80", 1),
    "hit": ([(259542, s, 0.4) for s in (0.15, 1.45, 2.69, 3.93, 5.13, 7.33)], "highpass=f=45", 0.9),
    "hurt": ([(256603, s, 0.75) for s in (0.27, 3.61, 6.97)], "highpass=f=90", 1),
    "stone": ([(319229, 0.22, 0.6)], "highpass=f=60", 1),
    "pickup": ([(569536, 3.2, 0.9), (569536, 4.3, 0.9), (569542, 6.05, 0.8)], "highpass=f=120", 1),
    "grip": ([(569536, 5.0, 1.6)], "highpass=f=100", 1),
    "thunder": ([(446753, 1.0, 11), (399656, 0.05, 8.5)], "highpass=f=30", 1),
    "gust": ([(459981, 2, 4.6), (459981, 8, 4), (459981, 13.8, 4.4), (459981, 19.2, 4.4)], "highpass=f=50,lowpass=f=5000", 0.9),
    "radio": ([(454259, 0.05, 0.3), (454259, 4.88, 0.3), (454259, 10.14, 0.3)], "highpass=f=350,lowpass=f=3800", 1),
    "static": ([(50750, 13.68, 1.7), (50750, 26.2, 2.1), (50750, 34.65, 1.3)], "highpass=f=350,lowpass=f=3800", 1),
    "engine_dies": ([(479520, 17, 15.5)], "highpass=f=35", 0.95),
    "party": ([(806650, 60.23, 7.442)], "highpass=f=35,lowpass=f=300", 1),
    "chair": ([(188204, 17.55, 1.9), (188204, 24.75, 1.3), (485145, 0.15, 2.3), (832998, 0.75, 1.7)], "highpass=f=60", 0.95),
    "cutlery": ([(466329, 6.75, 0.8), (466329, 10.55, 0.6), (466329, 11.75, 0.6), (466329, 16.75, 0.6), (450783, 0, 0.6), (450783, 1.15, 0.6), (450783, 3.55, 0.8)], "highpass=f=150", 1),
    "match": ([(248236, 0, 2.6)], "highpass=f=120", 1),
    "phone_buzz": ([(515295, 0, 1.05)], "highpass=f=60", 1),
}
# These must be heard the moment they happen, so what comes before the blow goes.
BLOWS = {"bare_step", "step_dirt", "step_leaves", "step_snow", "step_stone", "clap", "hit", "stone", "knock", "heart", "swing", "wardrobe_torn"}
# name: recording, start and seconds of a loop without a seam.
LOOPS = {
    "wind": (150174, 34, 17, "highpass=f=60"),
    "rain": (678435, 21, 12, "highpass=f=120"),
    "night": (475376, 4.5, 40, "highpass=f=260"),
    "radio_bed": (337700, 29, 9, "highpass=f=350,lowpass=f=3800"),
    "engine": (437863, 11.5, 15, "highpass=f=32"),
    "fall": (569539, 13, 14, "highpass=f=60"),
    "runners": (718116, 25, 11, "highpass=f=70"),
}


def load(number, effects):
    path = FOLDER / f"{number}.mp3"
    if not path.exists():
        FOLDER.mkdir(parents=True, exist_ok=True)
        url = f"https://cdn.freesound.org/previews/{number // 1000}/{number}_{AUTHORS[number]}-hq.mp3"
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})) as r:
            path.write_bytes(r.read())
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-af", effects, "-f", "f32le", "-ac", "1", "-ar", str(RATE), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, "<f4").astype(float)


def level(x, whole):
    """Same loudness for all: the loudest tenth of a second, or a loop as a whole."""
    n = len(x) if whole else min(len(x), RATE // 10)
    power = (x[: len(x) // n * n].reshape(-1, n) ** 2).mean(axis=1).max()
    x = x * 10 ** (LOUD / 20) / np.sqrt(power + 1e-12)
    return np.where(abs(x) > 0.7, np.sign(x) * (0.7 + 0.25 * np.tanh((abs(x) - 0.7) / 0.25)), x)


def write(name, x):
    (ROOT / "assets/sounds").mkdir(exist_ok=True)
    rate = "64k" if name in LOOPS else "80k"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", rate, str(ROOT / f"assets/sounds/{name}.mp3")], input=x.astype("<f4").tobytes(), check=True)


def takes(name):
    parts, effects, speed = TAKES[name]
    out, where = [np.zeros(int(PAD * RATE))], []
    at = PAD
    for number, start, seconds in parts:
        x = load(number, effects)[int(start * RATE) : int((start + seconds) * RATE)]
        x = np.interp(np.arange(0, len(x) - 1, speed), np.arange(len(x)), x)
        if name in BLOWS:
            n = RATE // 200
            loud = np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(axis=1))
            x = x[max(0, int(np.argmax(loud > loud.max() * 0.2)) - 3) * n :]
        rise, fall = min(len(x) // 8, int(0.012 * RATE)), min(len(x) // 3, int(0.35 * RATE))
        x[:rise] *= np.linspace(0, 1, rise)
        x[-fall:] *= np.linspace(1, 0, fall) ** 1.5
        out += [level(x, False), np.zeros(int(PAD * RATE))]
        where.append([round(at, 3), round(len(x) / RATE, 3)])
        at += (len(x) + int(PAD * RATE)) / RATE
    write(name, np.concatenate(out))
    return where


def loop(name):
    number, start, seconds, effects = LOOPS[name]
    n, blend = int(seconds * RATE), int(1.2 * RATE)
    x = load(number, effects)[int(start * RATE) :][: n + blend].copy()
    ramp = np.linspace(0, np.pi / 2, blend)
    x[:blend] = x[:blend] * np.sin(ramp) + x[n:] * np.cos(ramp)
    x = level(x[:n], True)
    # The file repeats a little at both ends, so MP3 padding never falls in the loop.
    edge = int(0.2 * RATE)
    write(name, np.concatenate([x[-edge:], x, x[:edge]]))
    return [0.1, round(0.1 + n / RATE, 5)]


listed = ROOT / "src/sound-list.js"
wanted = sys.argv[2:] or [*TAKES, *LOOPS]
old = json.loads(listed.read_text().split("=", 1)[1].rstrip().rstrip(";")) if listed.exists() and sys.argv[2:] else {}
for name in wanted:
    old[name] = {"loop": loop(name)} if name in LOOPS else {"takes": takes(name)}
    print(name, old[name], flush=True)
listed.write_text("// Written by tools/make_sounds.py: where each take starts and how long it is, in seconds.\nexport const SOUND_LIST=" + json.dumps(old, separators=(",", ":")).replace('},"', '},\n"') + ";\n")

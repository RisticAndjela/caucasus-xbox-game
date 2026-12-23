"""Sound for "The last set", then the finished video for the phone.

Usage: python3 tools/score_last_set.py FRAMES_FOLDER [RECORDINGS_FOLDER]
Everything heard is a real recording or a finished piece of music, all CC0 from
Freesound (see ASSET_SOURCES.md). Missing ones are fetched into the recordings
folder. Nothing is synthesized. Needs NumPy and ffmpeg.
"""
import subprocess
import sys
import urllib.request
import wave
from pathlib import Path

import numpy as np

RATE, LENGTH, BEAT = 48000, 483 / 24, 60 / 124
N = int(RATE * LENGTH)
OUT = Path(__file__).resolve().parent.parent / "assets/phone"
FRAMES = Path(sys.argv[1])
FOLDER = Path(sys.argv[2]) if len(sys.argv) > 2 else FRAMES / "recordings"
# Freesound number: its author's number, needed for the address of the preview.
AUTHORS = {806650: 2520418, 342410: 3356610, 379280: 4298084, 207994: 1038806, 439258: 7758073, 491405: 9616576, 249671: 1712614, 609973: 10386673, 850492: 11653850, 514585: 5581097, 131599: 823769, 504626: 4437257, 578493: 6911631, 202612: 1442200, 398817: 5923045, 459981: 6253486, 271045: 2276808, 396055: 1106446}
rng = np.random.default_rng(11)
t = np.arange(N) / RATE


def load(number, effects="anull"):
    path = FOLDER / f"{number}.mp3"
    if not path.exists():
        FOLDER.mkdir(parents=True, exist_ok=True)
        url = f"https://cdn.freesound.org/previews/{number // 1000}/{number}_{AUTHORS[number]}-hq.mp3"
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})) as r:
            path.write_bytes(r.read())
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-af", effects, "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2).astype(float)


def cut(x, start, seconds, fade_in=0.01, fade_out=0.05):
    x = x[int(start * RATE) : int((start + seconds) * RATE)].copy()
    a, b = max(1, int(fade_in * RATE)), max(1, int(fade_out * RATE))
    x[:a] *= np.linspace(0, 1, a)[:, None]
    x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x


def level(x, db):
    """Sets how loud the loud half of a recording is."""
    blocks = x[: len(x) // 2400 * 2400].reshape(-1, 2400, 2)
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
    """The open stage and the slope behind it, answering a little."""
    k = np.arange(int(seconds * RATE)) / RATE
    tail = np.random.default_rng(3).normal(size=(len(k), 2)) * np.exp(-k * 6.9 / seconds)[:, None]
    tail[: int(0.012 * RATE)] = 0
    size = 1 << int(np.ceil(np.log2(len(x) + len(tail))))
    f = np.fft.rfftfreq(size, 1 / RATE)
    shape = (1 / (1 + (f / 3800) ** 2) * (f / (f + 180)))[:, None]
    out = np.fft.irfft(np.fft.rfft(x, size, axis=0) * np.fft.rfft(tail, size, axis=0) * shape, size, axis=0)[: len(x)]
    return x + out * wet * np.sqrt((x**2).mean() / ((out**2).mean() + 1e-15))


# The set itself, slowed from 129 to 124 beats so it falls on his movements. It
# is written for big speakers: the middle is lifted so a phone can carry it too.
MUSIC = "highpass=f=38,lowshelf=g=-7:f=130,equalizer=f=900:t=q:w=0.7:g=8,highshelf=g=9:f=1600"
track = level(cut(speed(load(806650, MUSIC), 124 / 129), (60.23 - 76 * 60 / 129) * 129 / 124, 9), -17)
loop = speed(load(342410, "highpass=f=1500"), 1)[: int(round(4 * BEAT * RATE))]
drums = level(np.concatenate([loop] * 5)[: len(track)], -27)
song = track.copy()
song[: len(drums)] += drums
# The platter is stopped by hand.
rate = np.where(t < 6.6, 1.0, np.clip(1 - (t - 6.6) / 0.85, 0, 1) ** 0.8)
place = np.cumsum(rate)
played = np.stack([np.interp(place, np.arange(len(song)), song[:, c]) for c in (0, 1)], axis=1) * np.clip((7.45 - t) / 0.03, 0, 1)[:, None]
mix = hall(played, 1.1, 0.16)

# A small concert's own audience, over the music and then on its own.
people = np.zeros((N, 2))
gig = level(cut(load(379280, "highpass=f=160"), 2, LENGTH, 0.3), -23)
put(people, 0, gig)
people *= ride((0, 1), (1.5, -4), (5.5, -3), (6.6, 1), (7.6, -4), (8.5, -9), (8.7, -30), (9.2, -90))
talk = level(cut(load(207994, "highpass=f=180"), 6, 3.2, 0.5, 0.25), -25)
put(people, 6.7, talk)
# The light goes: a gasp first, and then all of them.
panic = load(491405, "highpass=f=130")
terror = np.zeros((N, 2))
put(terror, 8.62, level(cut(load(439258, "highpass=f=130"), 5.2, 1.6, 0.01, 0.6), -17))
put(terror, 8.95, level(cut(panic, 0.5, 4.6, 0.12, 1.4), -16))
put(terror, 9.45, pan(level(cut(panic, 25.0, 3.4, 0.05, 1.2), -17), 0.35))
put(terror, 9.5, pan(level(cut(load(249671, "highpass=f=200"), 1.42, 2.9, 0.02, 1.0), -20), -0.3))
put(terror, 9.62, pan(level(cut(load(609973), 0, 1.9, 0.01, 0.3), -19), 0.45))
girls = load(850492, "highpass=f=200")
put(terror, 9.15, pan(level(cut(girls, 0.0, 1.9, 0.02, 0.3), -21), -0.6))
put(terror, 10.7, pan(level(cut(girls, 9.0, 1.9, 0.02, 0.4), -22), 0.6))
terror *= ride((0, 0), (10.8, 0), (12.2, -9), (13.2, -34), (13.6, -90))
running = load(514585, "highpass=f=70")
for i in range(14):
    put(terror, 9.2 + i * 0.12, pan(level(cut(speed(running, rng.uniform(0.85, 1.2)), rng.uniform(0, 6), 2.4, 0.2, 1.0), -30), rng.uniform(-0.8, 0.8)))
mix += hall(people, 1.4, 0.2) + hall(terror, 1.7, 0.28)

# The lamp's switch, the lamp's own hum, and bare feet on the boards.
rest = np.zeros((N, 2))
switch = level(cut(load(131599), 0.15, 1.2, 0.002, 0.7), -24)
for at in (8.6, 9.4, 12.2, 13.05, 15.0, 17.4):
    put(rest, at, switch)
lamp = load(202612)
for at, seconds in ((7.5, 1.1), (9.4, 2.8), (15.0, 2.4)):
    put(rest, at, level(cut(lamp, 3 + at, seconds, 0.02, 0.02), -38))
put(rest, 12.3, level(cut(load(396055), 4, 1.3, 0.05, 0.1), -30))
# One voice is left in the second darkness. It stops in the middle.
put(rest, 12.8, pan(level(cut(girls, 18.0, 0.68, 0.02, 0.01), -21), -0.15))
put(rest, 13.47, level(cut(load(504626), 0.12, 1.3, 0.002, 0.3), -19))
put(rest, 14.0, level(cut(load(578493), 6, 1.25, 0.15, 0.25), -30))
# The record has run to its end and goes on turning.
put(rest, 14.6, level(cut(load(398817), 3.2, 2.85, 0.5, 0.02), -33))
mix += hall(rest, 1.3, 0.22)

# Night air under everything, and whoever is holding the phone.
air = level(cut(load(459981, "lowpass=f=900"), 14, LENGTH, 0.5, 0.05), -44)
put(mix, 0, air[:N])
breath = load(271045, "highpass=f=180")
put(mix, 15.6, level(cut(breath, 3.9, 1.7, 0.1, 0.2), -37))
put(mix, 17.8, level(cut(breath, 8.4, 2.3, 0.1, 0.08), -31))

sound = FRAMES / "sound.wav"
with wave.open(str(sound), "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(RATE)
    f.writeframes((np.clip(mix * 0.7, -1, 1) * 32767).astype("<i2").tobytes())
if "--sound-only" in sys.argv:
    sys.exit()
OUT.mkdir(parents=True, exist_ok=True)
subprocess.run(
    ["ffmpeg", "-y", "-v", "error", "-framerate", "24", "-i", str(FRAMES / "%04d.jpg"), "-i", str(sound), "-vf", "scale=540:960:flags=lanczos", "-af", "acompressor=threshold=-14dB:ratio=2.5:attack=8:release=160:makeup=1.6,alimiter=limit=0.89:level=false", "-c:v", "libvpx-vp9", "-crf", "38", "-b:v", "0", "-row-mt", "1", "-cpu-used", "3", "-pix_fmt", "yuv420p", "-c:a", "libopus", "-b:a", "128k", "-shortest", str(OUT / "last-set.webm")],
    check=True,
)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(FRAMES / "0040.jpg"), "-quality", "82", str(OUT / "last-set.webp")], check=True)

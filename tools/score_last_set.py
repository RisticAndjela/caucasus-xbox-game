"""Sound for "The last set", then the finished video for the phone.

Usage: python3 tools/score_last_set.py FRAMES_FOLDER
Music, crowd and steps are made here from sines and noise; the screams also use the
game's own scream recording (CC0, see ASSET_SOURCES.md). Needs NumPy and ffmpeg.
"""
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

RATE, LENGTH, BEAT = 48000, 483 / 24, 60 / 124
N = int(RATE * LENGTH)
rng = np.random.default_rng(7)
OUT = Path(__file__).resolve().parent.parent / "assets/phone"


def lowpass(x, hz):
    spectrum = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / RATE)
    return np.fft.irfft(spectrum / (1 + (f / hz) ** 4) ** 0.5, len(x))


def highpass(x, hz):
    return x - lowpass(x, hz)


def put(track, at, sound, gain=1.0):
    i = int(at * RATE)
    part = sound[: max(0, len(track) - i)]
    track[i : i + len(part)] += part * gain


def span(seconds):
    return np.arange(int(seconds * RATE)) / RATE


def music(seconds):
    out = np.zeros(int(seconds * RATE))
    t = span(0.34)
    kick = np.sin(2 * np.pi * (46 * t + 9 * (1 - np.exp(-t * 26)))) * np.exp(-t * 9)
    h = span(0.06)
    hat = highpass(rng.normal(size=len(h)), 6000) * np.exp(-h * 70)
    b = span(BEAT / 2)
    notes = [55, 55, 65.4, 55, 55, 49, 65.4, 73.4]
    for i in range(int(seconds / BEAT) + 1):
        put(out, i * BEAT, kick, 0.9)
        put(out, (i + 0.5) * BEAT, hat, 0.10)
        hz = notes[i % 8]
        saw = 2 * ((b * hz) % 1) - 1
        put(out, (i + 0.5) * BEAT, lowpass(saw * np.minimum(1, (BEAT / 2 - b) * 60), 420), 0.42)
        for k, ratio in enumerate([4, 4.757, 5.993, 8]):
            s = span(0.16)
            put(out, (i + k / 4) * BEAT, np.sin(2 * np.pi * hz * ratio * s) * np.exp(-s * 26), 0.085)
    return out


# The set, then a tape dragged to a stop.
rate = np.ones(N)
t = np.arange(N) / RATE
drag = (t > 6.6) & (t < 7.45)
rate[drag] = np.clip(1 - (t[drag] - 6.6) / 0.85, 0, 1) ** 0.8
rate[t >= 7.45] = 0
position = np.cumsum(rate) / RATE
song = music(9)
played = np.interp(position * RATE, np.arange(len(song)), song) * (t < 7.45)
# Heard through a small microphone, on an empty floor.
room = played.copy()
for delay, gain in [(0.043, 0.32), (0.097, 0.24), (0.181, 0.15), (0.31, 0.09)]:
    k = int(delay * RATE)
    room[k:] += played[:-k] * gain
mix = np.tanh(highpass(room, 70) * 1.5) * 0.42


def recording(name):
    path = OUT.parent / "sounds" / name
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(RATE), "-"], check=True, capture_output=True).stdout
    x = np.frombuffer(raw, "<f4").astype(float)
    return x / np.abs(x).max()


def faster(x, rate):
    return np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)


def voice(seconds, start, top, end, rough=0.0):
    """One throat: a pitch that rises and falls, through the shape of an open mouth."""
    s = span(seconds)
    k = s / seconds
    hz = np.interp(k, [0, 0.18, 0.7, 1], [start, top, top * 0.96, end]) * (1 + 0.018 * np.sin(2 * np.pi * rng.uniform(5, 7.5) * s))
    hz = hz * (1 + rough * lowpass(rng.normal(size=len(s)), 60) * 6)
    phase = np.cumsum(hz) / RATE
    out = sum(np.sin(2 * np.pi * phase * n) * (np.exp(-((hz * n - 1150) / 620) ** 2) + 0.55 * np.exp(-((hz * n - 2900) / 800) ** 2) + 0.12 / n) for n in range(1, 9))
    out += highpass(rng.normal(size=len(s)), 1800) * 0.10
    return out * np.minimum(1, k * 14) * np.minimum(1, (1 - k) * 5) ** 1.4


def crowd_room(x):
    out = x.copy()
    for delay, gain in [(0.031, 0.4), (0.073, 0.3), (0.127, 0.22), (0.223, 0.14), (0.35, 0.08)]:
        k = int(delay * RATE)
        out[k:] += x[:-k] * gain
    return out


# A full floor: a murmur under the music, whoops on the beat, clapping.
people = np.zeros(N)
murmur = lowpass(highpass(rng.normal(size=N), 250), 1100)
murmur *= 0.6 + 0.4 * np.clip(lowpass(rng.normal(size=N), 5) * 60, -1, 1)
people += murmur * np.interp(t, [0, 6.6, 7.4, 8.6, 9.0, 12.2, 12.8], [0.5, 0.5, 0.42, 0.36, 0.3, 0.12, 0])
for _ in range(34):
    at = rng.uniform(0, 6.4)
    put(people, at, voice(rng.uniform(0.35, 0.9), rng.uniform(190, 330), rng.uniform(340, 620), rng.uniform(230, 400)), rng.uniform(0.02, 0.07))
for beat in range(1, int(6.4 / BEAT), 2):
    for _ in range(14):
        c = span(0.05)
        put(people, beat * BEAT + rng.normal(0, 0.022) + 0.03, highpass(rng.normal(size=len(c)), 900) * np.exp(-c * 95), rng.uniform(0.02, 0.05))
# Puzzled voices when the music dies.
for _ in range(9):
    put(people, rng.uniform(7.2, 8.4), voice(rng.uniform(0.3, 0.6), rng.uniform(140, 260), rng.uniform(170, 300), rng.uniform(120, 200)), rng.uniform(0.03, 0.06))
# The light goes out and they scream; it comes back and they scream at what they see.
scream = recording("scream.mp3")
for first, last, count, loud in [(8.64, 9.15, 24, 1.1), (9.5, 10.5, 20, 1.0), (10.5, 12.0, 9, 0.55), (12.22, 12.5, 5, 0.6)]:
    for i in range(count):
        at = first + (last - first) * (i / count) ** 1.4 + rng.uniform(0, 0.08)
        near = rng.uniform(0.25, 1) * loud
        if i % 3 == 0:
            sound = lowpass(faster(scream, rng.uniform(0.78, 1.3)), 2200 + 5000 * near)
            put(people, at, sound, 0.20 * near)
        else:
            woman = rng.random() < 0.6
            top = rng.uniform(780, 1250) if woman else rng.uniform(380, 620)
            put(people, at, voice(rng.uniform(0.7, 1.8), top * 0.6, top, top * 0.55, 0.05), 0.085 * near)
# Many feet leaving.
for _ in range(190):
    at = rng.triangular(9.1, 10.3, 12.6)
    f = span(0.12)
    put(people, at, np.sin(2 * np.pi * rng.uniform(55, 95) * f) * np.exp(-f * 38) + lowpass(rng.normal(size=len(f)), 900) * np.exp(-f * 60) * 0.6, rng.uniform(0.03, 0.11))
# One voice is left in the second darkness. It stops in the middle.
alone = lowpass(faster(scream, 0.93), 3200)[: int(0.62 * RATE)]
alone[-int(0.012 * RATE) :] *= np.linspace(1, 0, int(0.012 * RATE))
people = crowd_room(people)
put(people, 12.86, alone, 0.26)
mix *= 0.8
mix += np.tanh(people * 1.25) * 0.72

wind = lowpass(rng.normal(size=N), 260)
mix += wind / np.abs(wind).max() * 0.055 * (0.7 + 0.3 * np.sin(t * 0.9))
hum = (np.sin(2 * np.pi * 50 * t) + 0.5 * np.sin(2 * np.pi * 150 * t)) * 0.018
mix += hum * (((t > 7.5) & (t < 8.6)) | ((t > 9.4) & (t < 12.2)) | ((t > 15) & (t < 17.4)))


def switch(at, gain=0.25):
    s = span(0.05)
    put(mix, at, lowpass(rng.normal(size=len(s)), 3000) * np.exp(-s * 120), gain)


for at in (8.6, 9.4, 12.2, 13.05, 13.17, 15.0, 17.4):
    switch(at)


def step(at, gain):
    s = span(0.4)
    put(mix, at, np.sin(2 * np.pi * (52 * s - 18 * s**2)) * np.exp(-s * 13) + lowpass(rng.normal(size=len(s)), 700) * np.exp(-s * 30) * 0.5, gain)


# Bare feet on boards, nearer each time; then something heavy taken away.
for at, gain in [(10.35, 0.10), (11.0, 0.14), (11.6, 0.19), (12.5, 0.26), (12.85, 0.3)]:
    step(at, gain)
step(13.5, 0.55)
s = span(1.1)
drag_sound = lowpass(highpass(rng.normal(size=len(s)), 180), 900) * np.sin(np.pi * s / 1.1) * (0.6 + 0.4 * np.sin(s * 21))
put(mix, 13.75, drag_sound, 0.16)
# The tape tries once more, a few notes.
for i, hz in enumerate([220, 261.6, 207.7]):
    s = span(0.7)
    put(mix, 15.35 + i * 0.52, np.sin(2 * np.pi * hz * (1 + 0.012 * np.sin(s * 19)) * s) * np.exp(-s * 5), 0.05)
# Slow breathing that belongs to whoever holds the phone.
for at in (9.9, 14.2, 16.3, 18.3, 19.35):
    s = span(0.85)
    put(mix, at, lowpass(highpass(rng.normal(size=len(s)), 500), 1500) * np.sin(np.pi * s / 0.85) ** 2, 0.075 if at < 17 else 0.13)
mix[-int(0.02 * RATE) :] *= np.linspace(1, 0, int(0.02 * RATE))
mix = np.clip(mix * 0.85, -0.95, 0.95)

frames = Path(sys.argv[1])
sound = frames / "sound.wav"
with wave.open(str(sound), "wb") as f:
    f.setnchannels(1)
    f.setsampwidth(2)
    f.setframerate(RATE)
    f.writeframes((mix * 32767).astype("<i2").tobytes())
OUT.mkdir(parents=True, exist_ok=True)
subprocess.run(
    ["ffmpeg", "-y", "-v", "error", "-framerate", "24", "-i", str(frames / "%04d.jpg"), "-i", str(sound), "-vf", "scale=540:960:flags=lanczos", "-c:v", "libvpx-vp9", "-crf", "38", "-b:v", "0", "-row-mt", "1", "-cpu-used", "3", "-pix_fmt", "yuv420p", "-c:a", "libopus", "-b:a", "64k", "-shortest", str(OUT / "last-set.webm")],
    check=True,
)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(frames / "0040.jpg"), "-quality", "82", str(OUT / "last-set.webp")], check=True)

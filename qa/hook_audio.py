"""Sound design for the OS promo hook ("Say goodbye" into the drop).

Writes:
  public/sfx/os/thump.wav     short deep hit with a click, for slams and each team crossed out
  public/sfx/os/subdrop.wav   pitched-down sine boom under the drop
  public/sfx/os/swell.wav     reverse-cymbal swell that peaks exactly at its end
  public/music/os/uplifting-bass-hook.mp3
      the music with a low-pass filter that closes on "Say goodbye" and sweeps
      fully open through the drum fill into the drop, plus a short breath before the drop
  public/vo/os/os2-bye-fx.wav "Say goodbye." with a short hall tail

Usage: .venv\\Scripts\\python.exe qa\\hook_audio.py
"""
import subprocess

import librosa
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, sosfilt_zi

SR = 48000
PERIOD = 0.44755
DROP = 15.975
B = lambda n: DROP + n * PERIOD  # noqa: E731

rng = np.random.default_rng(7)


def save_sfx(name: str, x: np.ndarray) -> None:
    x = x / np.max(np.abs(x)) * 0.89
    sf.write(f"public/sfx/os/{name}.wav", x.astype(np.float32), SR)
    print("sfx", name, f"{len(x) / SR:.2f}s")


def sweep(f: np.ndarray) -> np.ndarray:
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


# Thump: 160 Hz falling to 48 Hz, a mid knock so it reads on phone speakers, and a click.
t = np.arange(int(0.5 * SR)) / SR
body = sweep(48 + 112 * np.exp(-t * 16)) * np.exp(-t * 8) * np.minimum(1, t * 900)
knock = np.sin(2 * np.pi * 210 * t) * np.exp(-t * 38) * 0.35
click = sosfilt(butter(2, 2500, "hp", fs=SR, output="sos"), rng.standard_normal(len(t))) * np.exp(-t * 420) * 0.5
save_sfx("thump", np.tanh((body + knock + click) * 1.7))

# Sub drop: 100 Hz falling to 26 Hz over ~2.5 s, saturated so its harmonics survive small speakers.
t = np.arange(int(2.8 * SR)) / SR
sub = sweep(26 + 74 * np.exp(-t * 2.0)) * np.exp(-t * 1.35) * np.minimum(1, t * 400)
save_sfx("subdrop", np.tanh(sub * 2.0))

# Swell: band-passed noise rising steeply and cut dead at the end (peak = last sample).
d = 1.9
t = np.arange(int(d * SR)) / SR
noise = sosfilt(butter(2, [2800, 12500], "bp", fs=SR, output="sos"), rng.standard_normal(len(t)))
air = sosfilt(butter(2, [600, 2400], "bp", fs=SR, output="sos"), rng.standard_normal(len(t))) * 0.35
swell = (noise + air) * (t / d) ** 3.4
swell[-200:] *= np.linspace(1, 0, 200)
save_sfx("swell", swell)

# Music: time-varying 4th-order low-pass over the hook window.
src = "public/music/os/uplifting-bass-ext.mp3"
y, _ = librosa.load(src, sr=SR, mono=False)
if y.ndim == 1:
    y = np.stack([y, y])
close_a, close_b = B(-7), B(-6)  # "Say goodbye." to the first team crossed out
open_a, open_b = B(-4), DROP - 0.03  # bar before the drop: sweep open through the fill
LO, HI = 700.0, 20000.0


def cutoff(sec: float) -> float:
    if sec < close_a or sec >= open_b:
        return HI
    if sec < close_b:
        return HI * (LO / HI) ** ((sec - close_a) / (close_b - close_a))
    if sec < open_a:
        return LO
    p = ((sec - open_a) / (open_b - open_a)) ** 1.7
    return LO * (HI / LO) ** p


a_s, b_s = int((close_a - 0.3) * SR), int((open_b + 0.15) * SR)
seg = y[:, a_s:b_s].copy()
block = 128
out = np.zeros_like(seg)
zi = None
for start in range(0, seg.shape[1], block):
    f = min(cutoff((a_s + start) / SR), SR / 2 * 0.95)
    sos = butter(4, f, "lp", fs=SR, output="sos")
    if zi is None:
        zi = np.stack([sosfilt_zi(sos) * seg[c, 0] for c in range(2)])
    for c in range(2):
        out[c, start:start + block], zi[c] = sosfilt(sos, seg[c, start:start + block], zi=zi[c])
# Crossfade in and out of the processed window so there is no seam.
fade = int(0.04 * SR)
w = np.ones(seg.shape[1])
w[:fade] = np.linspace(0, 1, fade)
w[-fade:] = np.linspace(1, 0, fade)
seg = seg * (1 - w) + out * w
y[:, a_s:b_s] = seg
# A breath before the drop: dip the music for the last few frames before the downbeat.
g = np.ones(y.shape[1])
d0, d1 = int((DROP - 0.11) * SR), int((DROP - 0.006) * SR)
r = int(0.01 * SR)
g[d0:d1] = 0.35
g[d0 - r:d0] = np.linspace(1, 0.35, r)
g[d1:d1 + r] = np.linspace(0.35, 1, r)
y = y * g
wav = "out/qa/uplifting-bass-hook.wav"
sf.write(wav, y.T.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "320k", "public/music/os/uplifting-bass-hook.mp3"], check=True)
print("music public/music/os/uplifting-bass-hook.mp3")

# "Say goodbye." with a short hall tail.
subprocess.run(
    [
        "ffmpeg", "-y", "-v", "error", "-i", "public/vo/os/os2-bye.wav", "-af",
        "apad=pad_dur=1.3,aecho=0.9:0.85:37|59|83|113|151|199|263:0.34|0.29|0.25|0.2|0.15|0.11|0.07",
        "-ar", str(SR), "public/vo/os/os2-bye-fx.wav",
    ],
    check=True,
)
print("vo public/vo/os/os2-bye-fx.wav")

"""Synthesises the promo's transition sounds: short, soft swishes of filtered air.
No tone and no boom, so they sit under the voice and music instead of on top of them.
Usage: .venv\\Scripts\\python.exe qa\\p2-swish.py
"""
import os

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
OUT = os.path.join("public", "sfx", "p2")
os.makedirs(OUT, exist_ok=True)


def band(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)


def swish(name, seconds, peak_at, lo, hi, gain_db, seed):
    """Air that sweeps from the `lo` band to the `hi` band, swelling to `peak_at` and falling away."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    noise = np.random.default_rng(seed).standard_normal(n)
    sweep = np.clip(t / seconds, 0, 1) ** 0.8
    sig = band(noise, *lo) * (1 - sweep) + band(noise, *hi) * sweep
    rise = np.clip(t / peak_at, 0, 1) ** 2.2
    fall = np.clip((seconds - t) / (seconds - peak_at), 0, 1) ** 2.6
    sig = sig * np.minimum(rise, fall)
    sig = sig / np.max(np.abs(sig)) * 10 ** (gain_db / 20)
    # A touch of width: the right channel trails by a fraction of a millisecond.
    stereo = np.stack([sig, np.roll(sig, 18)], axis=1)
    sf.write(os.path.join(OUT, name), stereo, SR, subtype="PCM_16")
    print(name, f"{seconds:.2f}s", f"peak at {peak_at:.2f}s")


# Chapter change: a little longer, sweeping up.
swish("swish.wav", 0.42, 0.17, (350, 1400), (1800, 7000), -6, 7)
# Cut inside a chapter: shorter and lighter.
swish("swish-soft.wav", 0.30, 0.12, (700, 2200), (2400, 8000), -9, 11)

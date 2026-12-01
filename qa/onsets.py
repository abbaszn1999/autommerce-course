"""Drum onsets of a track inside a time window, with their strength.

Usage: .venv\\Scripts\\python.exe qa\\onsets.py track.mp3 start_s end_s
"""
import sys

import librosa
import numpy as np

path, a, b = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
y, sr = librosa.load(path, sr=22050, mono=True, offset=max(0, a - 1), duration=b - a + 2)
perc = librosa.effects.percussive(y)
env = librosa.onset.onset_strength(y=perc, sr=sr)
frames = librosa.onset.onset_detect(onset_envelope=env, sr=sr, delta=0.2)
t0 = max(0, a - 1)
for f in frames:
    t = t0 + librosa.frames_to_time(f, sr=sr)
    if a <= t <= b:
        print(f"{t:7.3f}  strength {env[f]:5.1f}")

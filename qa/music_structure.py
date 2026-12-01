"""Second-by-second structure of one track: total and drum (percussive) energy, section
boundaries, and the beat grid, written to <track>.beats.json for the edit to lock onto.

Usage: .venv\\Scripts\\python.exe qa\\music_structure.py public/music/scout/uplifting-bass.mp3
"""
import json
import sys
from pathlib import Path

import librosa
import numpy as np

path = Path(sys.argv[1])
y, sr = librosa.load(path, sr=22050, mono=True)
harm, perc = librosa.effects.hpss(y)
hop = 512
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, hop_length=hop)
beat_t = librosa.frames_to_time(beats, sr=sr, hop_length=hop)
onset_t = librosa.onset.onset_detect(y=perc, sr=sr, hop_length=hop, units="time", delta=0.25)

sec = sr
total = librosa.amplitude_to_db(librosa.feature.rms(y=y, hop_length=sec)[0], ref=np.max)
drums = librosa.amplitude_to_db(librosa.feature.rms(y=perc, hop_length=sec)[0], ref=np.max)
mfcc = librosa.feature.mfcc(y=y, sr=sr, hop_length=hop)
bounds = librosa.segment.agglomerative(mfcc, 10)
bound_t = librosa.frames_to_time(bounds, sr=sr, hop_length=hop)

print(f"{path.stem}: {len(y)/sr:.1f}s bpm={float(np.atleast_1d(tempo)[0]):.1f} beats={len(beat_t)} first beat={beat_t[0]:.2f}s")
print("sections:", " ".join(f"{t:.1f}" for t in bound_t))
print(" sec  total drums")
for i in range(len(total)):
    bar = "#" * int(max(0, 40 + total[i]) / 2)
    dbar = "*" * int(max(0, 40 + drums[i]) / 2)
    print(f"{i:4}  {total[i]:5.0f} {drums[i]:5.0f}  {bar:20} {dbar}")

out = path.with_suffix(".beats.json")
out.write_text(json.dumps({
    "bpm": float(np.atleast_1d(tempo)[0]),
    "beats": [round(float(t), 3) for t in beat_t],
    "hits": [round(float(t), 3) for t in onset_t],
    "sections": [round(float(t), 2) for t in bound_t],
}, indent=1))
print("wrote", out)

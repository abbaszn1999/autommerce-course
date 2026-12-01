"""Fits an exact constant-tempo grid to a track's drum hits, anchored on a known downbeat
(the drop), and writes the grid the edit uses: beat times, bar downbeats and hits.

Usage: beat_grid.py <track.wav> <anchor_s> <min_period> <max_period> <out.json>
"""
import json
import sys

import librosa
import numpy as np

path, anchor, pmin, pmax, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
y, sr = librosa.load(path, sr=22050, mono=True)
dur = len(y) / sr
hits = librosa.onset.onset_detect(y=librosa.effects.percussive(y), sr=sr, units="time", delta=0.2)
after = hits[hits > anchor - 0.05]


def score(period: float) -> float:
    eighth = period / 2
    phase = ((after - anchor) / eighth) % 1.0
    err = np.minimum(phase, 1 - phase) * eighth
    return float(np.mean(err < 0.035))


periods = np.arange(pmin, pmax, 0.00005)
scores = [score(p) for p in periods]
p = float(periods[int(np.argmax(scores))])
print(f"period {p:.5f}s = {60 / p:.2f} BPM, {max(scores) * 100:.0f}% of drum hits within 35 ms of the eighth grid")

first = anchor - np.floor(anchor / p) * p
beats = np.arange(first, dur, p)
bars = [float(b) for i, b in enumerate(beats) if round((b - anchor) / p) % 4 == 0]
json.dump(
    {
        "bpm": 60 / p,
        "period": p,
        "anchor": anchor,
        "beats": [round(float(b), 4) for b in beats],
        "bars": [round(b, 4) for b in bars],
        "hits": [round(float(h), 3) for h in hits],
        "duration": dur,
    },
    open(out, "w"),
    indent=1,
)
print(f"wrote {out}: {len(beats)} beats, {len(bars)} bars, {len(hits)} hits, {dur:.1f}s")

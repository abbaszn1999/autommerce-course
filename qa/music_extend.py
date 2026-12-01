"""Lengthens a track by repeating N beats, at the splice where the music on both sides of the
join matches best (beat-synchronous chroma + MFCC), with a short equal-power crossfade.
Writes the new track and its beat grid.

Usage: music_extend.py <in.mp3> <out.wav> <beats> <earliest_s> <latest_s>
"""
import json
import sys
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

src, dst, n, lo, hi = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
y, sr = librosa.load(src, sr=44100, mono=False)
mono = librosa.to_mono(y)
_, beats = librosa.beat.beat_track(y=mono, sr=sr, hop_length=512)
bt = librosa.frames_to_time(beats, sr=sr, hop_length=512)
chroma = librosa.feature.chroma_cqt(y=mono, sr=sr, hop_length=512)
mfcc = librosa.feature.mfcc(y=mono, sr=sr, hop_length=512, n_mfcc=13)
feat = np.vstack([librosa.util.normalize(chroma, axis=0), mfcc / 50])
sync = librosa.util.sync(feat, beats, aggregate=np.mean)

best = None
for k in range(4, len(bt) - n - 4):
    if not (lo <= bt[k] and bt[k + n] <= hi):
        continue
    # After the join we hear the music that followed beat k, so the bars leading into
    # beat k+n should sound like the bars leading into beat k.
    before_k = sync[:, k - 4 : k]
    before_kn = sync[:, k + n - 4 : k + n]
    after_k = sync[:, k : k + 4]
    after_kn = sync[:, k + n : k + n + 4]
    d = np.linalg.norm(before_k - before_kn) + np.linalg.norm(after_k - after_kn)
    if best is None or d < best[0]:
        best = (d, k)

d, k = best
a, b = bt[k], bt[k + n]
print(f"splice: repeat {a:.3f}-{b:.3f}s ({b - a:.2f}s, {n} beats), distance {d:.2f}")
ia, ib = int(a * sr), int(b * sr)
fade = int(0.03 * sr)
t = np.linspace(0, np.pi / 2, fade)
head = y[:, :ib]
tail = y[:, ia:]
mix = head[:, -fade:] * np.cos(t) + tail[:, :fade] * np.sin(t)
out = np.concatenate([head[:, :-fade], mix, tail[:, fade:]], axis=1)
sf.write(dst, out.T, sr)

y2 = librosa.to_mono(out)
tempo, b2 = librosa.beat.beat_track(y=y2, sr=sr, hop_length=512)
bt2 = librosa.frames_to_time(b2, sr=sr, hop_length=512)
hits = librosa.onset.onset_detect(y=librosa.effects.percussive(y2), sr=sr, hop_length=512, units="time", delta=0.25)
Path(dst).with_suffix(".beats.json").write_text(
    json.dumps({"bpm": float(np.atleast_1d(tempo)[0]), "splice": [round(a, 3), round(b, 3)], "beats": [round(float(x), 3) for x in bt2], "hits": [round(float(x), 3) for x in hits]}, indent=1)
)
print(f"wrote {dst}: {out.shape[1] / sr:.1f}s, {len(bt2)} beats")

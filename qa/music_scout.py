"""Scores candidate promo tracks: tempo, punch (percussive share, beat strength), and structure
(energy per 4 s, where the big lifts happen) so the edit can be cut to a build and a drop.

Usage: .venv\\Scripts\\python.exe qa\\music_scout.py public/music/scout/*.mp3
"""
import sys
from pathlib import Path

import librosa
import numpy as np

for arg in sys.argv[1:]:
    for path in sorted(Path().glob(arg)) if "*" in arg else [Path(arg)]:
        y, sr = librosa.load(path, sr=22050, mono=True)
        dur = len(y) / sr
        tempo, beats = librosa.beat.beat_track(y=y, sr=sr)
        bpm = float(np.atleast_1d(tempo)[0])
        harm, perc = librosa.effects.hpss(y)
        perc_share = float(np.sum(perc**2) / (np.sum(y**2) + 1e-9))
        env = librosa.onset.onset_strength(y=y, sr=sr)
        beat_strength = float(np.mean(env[beats])) if len(beats) else 0.0
        rms = librosa.feature.rms(y=y, hop_length=sr)[0]
        db = librosa.amplitude_to_db(rms, ref=np.max)
        per4 = [float(np.mean(db[i : i + 4])) for i in range(0, len(db), 4)]
        lifts = [i * 4 for i in range(1, len(per4)) if per4[i] - per4[i - 1] >= 4]
        bright = float(np.mean(librosa.feature.spectral_centroid(y=y, sr=sr)))
        print(
            f"{path.stem:28} {dur:6.1f}s  bpm={bpm:6.1f}  perc={perc_share:.2f}  beat={beat_strength:4.1f}  "
            f"bright={bright/1000:4.1f}k  lifts@{lifts[:6]}"
        )
        print("   dB/4s:", " ".join(f"{int(v):>3}" for v in per4))

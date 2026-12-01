"""Extend the promo track on its bar lines, so the music grows with the edit instead of the edit squeezing.

Prepends one copy of the first bar (room for a longer opening) and repeats the two bars before a loop point
(room for a slower read). Seams are bar lines with a 25 ms equal-power crossfade.
Usage: py qa\\p2-music-ext.py   (writes public\\music\\p2\\track-ext.wav)
"""
import numpy as np
import soundfile as sf

SRC = r"public\music\p2\track.mp3"
DST = r"public\music\p2\track-ext.wav"
# Must match src/p2/base.ts.
DROP = 16.463
BEAT = 0.5117
FIRST = DROP - 32 * BEAT  # the first downbeat
LOOP_AT = DROP + 20 * BEAT  # repeat the 8 beats before this bar line
PRE_BEATS = 4
LOOP_BEATS = 8

import librosa

y, sr = librosa.load(SRC, sr=48000, mono=False)
y = y.T if y.ndim == 2 else np.stack([y, y], axis=1)
at = lambda t: int(round(t * sr))
fade = at(0.025)


def join(a, b):
    w = np.linspace(0, np.pi / 2, fade)[:, None]
    mid = a[-fade:] * np.cos(w) + b[:fade] * np.sin(w)
    return np.concatenate([a[:-fade], mid, b[fade:]])


bar1 = y[at(FIRST):at(FIRST + PRE_BEATS * BEAT) + fade]
head = y[at(FIRST):at(LOOP_AT) + fade]
again = y[at(LOOP_AT - LOOP_BEATS * BEAT):]
out = join(join(bar1, head), again)
sf.write(DST, out, sr, subtype="PCM_16")
print("seconds", round(len(out) / sr, 3), "->", DST)

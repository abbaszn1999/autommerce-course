"""Check the hook music against the original: alignment offset and the filter sweep (spectral centroid)."""
import subprocess

import numpy as np
import soundfile as sf
import librosa

SR = 48000


def decode(path: str) -> np.ndarray:
    tmp = "out/qa/_dec.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), tmp], check=True)
    return sf.read(tmp)[0]


a = decode("public/music/os/uplifting-bass-ext.mp3")
b = decode("public/music/os/uplifting-bass-hook.mp3")
seg_a, seg_b = a[SR * 1:SR * 6], b[SR * 1:SR * 6]
lags = range(-3000, 3001)
best = max(lags, key=lambda L: float(np.dot(seg_a[3000:-3000], np.roll(seg_b, -L)[3000:-3000])))
print(f"offset of hook vs original: {best} samples ({best / SR * 1000:.1f} ms)")
for name, x in (("orig", a), ("hook", b)):
    c = librosa.feature.spectral_centroid(y=x[int(11.5 * SR):int(17 * SR)].astype(np.float32), sr=SR, hop_length=SR // 4)[0]
    print(name, " ".join(f"{v / 1000:.1f}" for v in c))

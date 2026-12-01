"""Frame-to-frame motion for a set of videos: how often the picture is still, and how hard it moves.

Usage: .venv\\Scripts\\python.exe qa\\motion_stats.py file1.mp4 file2.mp4 ...
"""
import re
import subprocess
import sys

import numpy as np

STILL = 0.6  # mean luma difference (0-255) below which a frame counts as still


def diffs(path: str) -> np.ndarray:
    cmd = [
        "ffmpeg", "-hide_banner", "-i", path,
        "-vf", "fps=30,scale=480:-2,format=gray,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG",
        "-an", "-f", "null", "-",
    ]
    out = subprocess.run(cmd, capture_output=True, text=True).stderr
    return np.array([float(v) for v in re.findall(r"YAVG=([\d.]+)", out)])


windows = "--windows" in sys.argv
paths = [p for p in sys.argv[1:] if p != "--windows"]

print(f"{'video':44} {'dur':>6} {'still%':>7} {'longest still':>14} {'median':>7} {'p90':>6}")
for path in paths:
    d = diffs(path)
    if windows:
        for start in range(0, len(d), 60):
            w = d[start:start + 60]
            print(f"  {start / 30:5.1f}s  still {np.mean(w < STILL) * 100:5.1f}%  median {np.median(w):5.2f}")
    still = d < STILL
    longest = run = 0
    for s in still:
        run = run + 1 if s else 0
        longest = max(longest, run)
    name = path.replace("\\", "/").split("/")[-1][:44]
    print(f"{name:44} {len(d) / 30:6.1f} {still.mean() * 100:6.1f}% {longest / 30:12.1f}s {np.median(d):7.2f} {np.percentile(d, 90):6.2f}")

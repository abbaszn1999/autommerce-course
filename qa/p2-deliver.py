"""Deliver the 2026 promo: resize the render and master its audio to a loudness target (two-pass).

Usage: py qa\\p2-deliver.py in.mp4 out.mp4 <width> <height> [target_lufs]
"""
import json
import re
import subprocess
import sys

src, dst, width, height = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
target = float(sys.argv[5]) if len(sys.argv) > 5 else -16.0
norm = f"loudnorm=I={target}:TP=-1.5:LRA=11"

probe = subprocess.run(
    ["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-af", norm + ":print_format=json", "-f", "null", "-"],
    capture_output=True, text=True,
).stderr
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", probe, re.S).group(0))
second = (
    f"{norm}:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}"
    f":measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}"
)
subprocess.run(
    ["ffmpeg", "-y", "-v", "error", "-i", src,
     "-vf", f"scale={width}:{height}:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
     "-af", second, "-ar", "48000", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", dst],
    check=True,
)
print("measured", m["input_i"], "LUFS", m["input_tp"], "dBTP ->", dst)

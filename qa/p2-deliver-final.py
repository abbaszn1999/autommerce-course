"""Deliver a full-size 2026 promo master: same two-pass loudness mastering as p2-deliver.py, video copied as rendered.

Usage: py qa\\p2-deliver-final.py in.mp4 out.mp4 [target_lufs]
"""
import json
import re
import subprocess
import sys

src, dst = sys.argv[1], sys.argv[2]
target = float(sys.argv[3]) if len(sys.argv) > 3 else -16.0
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
    ["ffmpeg", "-y", "-v", "error", "-i", src, "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy",
     "-af", second, "-ar", "48000", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", dst],
    check=True,
)
print("measured", json.dumps(m), "->", dst)

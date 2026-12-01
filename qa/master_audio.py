"""Two-pass loudness master of a video's audio (video stream copied untouched).

Usage: py qa\\master_audio.py in.mp4 out.mp4 [target_lufs]
"""
import json
import re
import subprocess
import sys

src, dst = sys.argv[1], sys.argv[2]
target = float(sys.argv[3]) if len(sys.argv) > 3 else -14.0
norm = f"loudnorm=I={target}:TP=-1.0:LRA=9"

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
    ["ffmpeg", "-y", "-v", "error", "-i", src, "-map", "0", "-c:v", "copy", "-af", second,
     "-ar", "48000", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", dst],
    check=True,
)
print("measured", m["input_i"], "LUFS", m["input_tp"], "dBTP ->", dst)

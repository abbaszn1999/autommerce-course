"""Help-center screenshots from the real app captures: crop, resize and mark.

Each spec: {"out": "name", "src": "stage/file.png", "crop": [x, y, w, h] (CSS px, optional),
            "width": 1600, "marks": [{"box": "manifestName" | [x, y, w, h], "n": 1, "pad": 6}]}
Coordinates are CSS pixels of the 1600x900 capture viewport (images are 2x).

Usage: py kb/shots.py kb/specs-<batch>.json   → writes kb/img/<out>.jpg
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
CAPS = ROOT / "public" / "captures"
OUT = ROOT / "kb" / "img"
OUT.mkdir(parents=True, exist_ok=True)
ORANGE = (247, 109, 1)
DPR = 2

try:
    FONT = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 30)
except OSError:
    FONT = ImageFont.load_default()

_manifests: dict[str, dict] = {}


def boxes_for(src: str) -> dict:
    stage, file = src.split("/", 1)
    if stage not in _manifests:
        path = CAPS / stage / "manifest.json"
        _manifests[stage] = json.loads(path.read_text("utf-8")) if path.exists() else {"steps": []}
    for step in _manifests[stage]["steps"]:
        if step["file"].endswith(file):
            return step.get("boxes", {})
    return {}


def render(spec: dict) -> Path:
    im = Image.open(CAPS / spec["src"]).convert("RGB")
    named = boxes_for(spec["src"])
    draw = ImageDraw.Draw(im)
    for mark in spec.get("marks", []):
        b = mark["box"]
        if isinstance(b, str):
            nb = named.get(b)
            if not nb:
                print(f"  ! {spec['out']}: no box '{b}' in {spec['src']}")
                continue
            b = [nb["x"], nb["y"], nb["w"], nb["h"]]
        pad = mark.get("pad", 6)
        x0, y0 = (b[0] - pad) * DPR, (b[1] - pad) * DPR
        x1, y1 = (b[0] + b[2] + pad) * DPR, (b[1] + b[3] + pad) * DPR
        for k, alpha in ((14, 40), (9, 80)):
            glow = Image.new("RGBA", im.size, (0, 0, 0, 0))
            ImageDraw.Draw(glow).rounded_rectangle([x0 - k / 2, y0 - k / 2, x1 + k / 2, y1 + k / 2], radius=18, outline=ORANGE + (alpha,), width=k)
            im.paste(Image.alpha_composite(im.convert("RGBA"), glow).convert("RGB"))
        draw = ImageDraw.Draw(im)
        draw.rounded_rectangle([x0, y0, x1, y1], radius=14, outline=ORANGE, width=6)
        if "n" in mark:
            r = 26
            cx, cy = x0 + 4, y0 + 4
            draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=ORANGE, outline="white", width=4)
            label = str(mark["n"])
            tw, th = draw.textbbox((0, 0), label, font=FONT)[2:]
            draw.text((cx - tw / 2, cy - th / 2 - 4), label, font=FONT, fill="white")
    if spec.get("crop"):
        x, y, w, h = spec["crop"]
        im = im.crop((x * DPR, y * DPR, (x + w) * DPR, (y + h) * DPR))
    width = min(spec.get("width", 1600), im.width)
    if im.width != width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    out = OUT / f"{spec['out']}.jpg"
    im.save(out, quality=86, optimize=True, progressive=True)
    return out


if __name__ == "__main__":
    for spec in json.loads(Path(sys.argv[1]).read_text("utf-8")):
        out = render(spec)
        print(f"{out.name}\t{out.stat().st_size // 1024} KB\t{Image.open(out).size}")

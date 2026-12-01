"""Cuts the main logo PNG into its separate pieces (two "A" strokes, the arc,
two feet, the wordmark and the tagline) so each can be animated on its own,
pixel-exact to the brand file. Writes public/brand/<piece>.png (full canvas,
transparent outside the piece) and public/brand/pieces.json (bounding boxes)."""
import json
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "brand" / "logo-main.png"
OUT = ROOT / "public" / "brand"
OUT.mkdir(parents=True, exist_ok=True)

img = Image.open(SRC).convert("RGBA")
rgba = np.array(img).astype(np.int32)
r, g, b, a = rgba[..., 0], rgba[..., 1], rgba[..., 2], rgba[..., 3]
height, width = a.shape

# "Ink" = anything visibly different from the white background.
whiteness = np.minimum(np.minimum(r, g), b)
ink = (a > 20) & (whiteness < 235)

labels = np.zeros(ink.shape, dtype=np.int32)
components = []
next_label = 0
for y in range(height):
    for x in range(width):
        if not ink[y, x] or labels[y, x]:
            continue
        next_label += 1
        queue = deque([(y, x)])
        labels[y, x] = next_label
        pixels = []
        while queue:
            cy, cx = queue.popleft()
            pixels.append((cy, cx))
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < height and 0 <= nx < width and ink[ny, nx] and not labels[ny, nx]:
                    labels[ny, nx] = next_label
                    queue.append((ny, nx))
        ys = [p[0] for p in pixels]
        xs = [p[1] for p in pixels]
        components.append(
            {"label": next_label, "count": len(pixels), "x0": min(xs), "y0": min(ys), "x1": max(xs), "y1": max(ys)}
        )

def hue_of(component):
    mask = labels == component["label"]
    return float(r[mask].mean()), float(g[mask].mean()), float(b[mask].mean())

def is_gray(component):
    mr, mg, mb = hue_of(component)
    return max(mr, mg, mb) - min(mr, mg, mb) < 12

# The mark is colored; the wordmark and tagline are gray glyphs below it.
mark = [c for c in components if c["count"] > 3000 and not is_gray(c)]
text = [c for c in components if c["count"] > 15 and is_gray(c)]
# Two text lines: split the glyphs by their baseline (bottom edge).
baseline_split = (min(c["y1"] for c in text) + max(c["y1"] for c in text)) / 2

named = {}
for c in mark:
    mr, mg, mb = hue_of(c)
    if mb > mr * 0.8:  # violet arc
        named["arc"] = [c]
    elif mg > 45:  # orange strokes (green channel present)
        named.setdefault("strokes", []).append(c)
    else:  # deep red feet
        named.setdefault("feet", []).append(c)

strokes = sorted(named.get("strokes", []), key=lambda c: c["x0"])
feet = sorted(named.get("feet", []), key=lambda c: c["x0"])
pieces = {
    "stroke-small": [strokes[0]],
    "stroke-big": [strokes[1]],
    "arc": named["arc"],
    "foot-left": [feet[0]],
    "foot-right": [feet[1]],
    "wordmark": [c for c in text if c["y1"] < baseline_split],
    "tagline": [c for c in text if c["y1"] >= baseline_split],
}

meta = {"width": width, "height": height, "pieces": {}}
for name, comps in pieces.items():
    mask = np.zeros(ink.shape, dtype=bool)
    for c in comps:
        mask |= labels == c["label"]
    # Grow the mask by 2px so anti-aliased edges are kept.
    grown = mask.copy()
    for _ in range(2):
        grown[1:, :] |= grown[:-1, :]
        grown[:-1, :] |= grown[1:, :]
        grown[:, 1:] |= grown[:, :-1]
        grown[:, :-1] |= grown[:, 1:]
    out = np.array(img).copy()
    # Soft alpha from distance to white keeps the anti-aliasing smooth.
    soft = np.clip((255 - whiteness) * 255 / 60, 0, 255).astype(np.uint8)
    out[..., 3] = np.where(grown, np.minimum(out[..., 3], soft), 0)
    Image.fromarray(out.astype(np.uint8), "RGBA").save(OUT / f"{name}.png")
    ys, xs = np.nonzero(mask)
    meta["pieces"][name] = {"x0": int(xs.min()), "y0": int(ys.min()), "x1": int(xs.max()), "y1": int(ys.max())}

(OUT / "pieces.json").write_text(json.dumps(meta, indent=2))
print(json.dumps({k: (v["x0"], v["y0"], v["x1"], v["y1"]) for k, v in meta["pieces"].items()}))
print("components:", len(components), "mark:", len(mark), "text:", len(text))

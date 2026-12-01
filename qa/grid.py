"""Zoomed crop of a 2x screenshot with a labelled CSS-pixel grid, to read exact
element coordinates. Usage: grid.py <png> <x> <y> <w> <h> <out.png> [step]"""
import sys
from PIL import Image, ImageDraw, ImageFont

src, x, y, w, h, out = sys.argv[1], *map(int, sys.argv[2:6]), sys.argv[6]
step = int(sys.argv[7]) if len(sys.argv) > 7 else 20
img = Image.open(src).convert("RGB")
scale = img.width / 1600  # screenshots are 2x of the 1600 CSS viewport
crop = img.crop((int(x * scale), int(y * scale), int((x + w) * scale), int((y + h) * scale)))
zoom = 1.25
crop = crop.resize((int(crop.width * zoom), int(crop.height * zoom)))
draw = ImageDraw.Draw(crop)
font = ImageFont.load_default()
px = scale * zoom  # image pixels per CSS pixel
for gx in range((x // step) * step, x + w + 1, step):
    X = (gx - x) * px
    if X < 0:
        continue
    major = gx % (step * 5) == 0
    draw.line([(X, 0), (X, crop.height)], fill=(255, 0, 80) if major else (255, 150, 180), width=1)
    if major:
        draw.text((X + 2, 2), str(gx), fill=(200, 0, 60), font=font)
for gy in range((y // step) * step, y + h + 1, step):
    Y = (gy - y) * px
    if Y < 0:
        continue
    major = gy % (step * 5) == 0
    draw.line([(0, Y), (crop.width, Y)], fill=(0, 120, 255) if major else (150, 190, 255), width=1)
    if major:
        draw.text((2, Y + 2), str(gy), fill=(0, 80, 200), font=font)
crop.save(out)
print(out, crop.size)

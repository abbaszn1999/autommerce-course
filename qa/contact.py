"""Contact sheet of every image in a folder: python qa/contact.py <dir> <out.jpg> [cols] [cell]"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

src, out = Path(sys.argv[1]), sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 10
cell = int(sys.argv[4]) if len(sys.argv) > 4 else 180
files = sorted(p for p in src.iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"})
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * cell, rows * (cell + 16)), "#888")
draw = ImageDraw.Draw(sheet)
for i, path in enumerate(files):
    im = Image.open(path).convert("RGB")
    im.thumbnail((cell - 6, cell - 6))
    x, y = (i % cols) * cell, (i // cols) * (cell + 16)
    tile = Image.new("RGB", (cell - 4, cell - 4), "white")
    tile.paste(im, ((cell - 4 - im.width) // 2, (cell - 4 - im.height) // 2))
    sheet.paste(tile, (x + 2, y + 2))
    draw.text((x + 4, y + cell), path.stem[:24], fill="white")
sheet.save(out, quality=88)
print(out, len(files))

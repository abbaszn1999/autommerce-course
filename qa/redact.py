"""Hides account balances on the dashboard-tour captures (wallet + AI credit chips and stats values).

Originals are kept in capture/originals/ci-intro/. Coordinates are CSS px on the 1600x900 viewport; images are 2x.
"""
import shutil
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "captures" / "ci-intro"
BACKUP = ROOT / "capture" / "originals" / "ci-intro"
SCALE = 2

# Header: "$4.24" wallet chip and "7,439,522 available" credits chip.
HEADER_CHIPS = (1110, 6, 1354, 42)
# Dashboard stats row: the AI credits and Agent wallet values (text area, then the placeholder pill).
DASHBOARD_VALUES = [((852, 596, 992, 620), (856, 601, 978, 615)), ((1118, 596, 1168, 620), (1122, 601, 1160, 615))]
PILL = (234, 232, 240)


def px(box):
    return tuple(v * SCALE for v in box)


def erase_chips(img: Image.Image) -> None:
    x0, y0, x1, y1 = px(HEADER_CHIPS)
    fill = img.getpixel((x0 - 8 * SCALE, (y0 + y1) // 2))
    img.paste(fill, (x0, y0, x1, y1))


def placeholder(img: Image.Image, area, pill) -> None:
    """Clears the value and draws a soft skeleton pill in its place."""
    x0, y0, x1, y1 = px(area)
    img.paste(img.getpixel((x1 + 2, y0)), (x0, y0, x1, y1))
    px0, py0, px1, py1 = px(pill)
    w, h, k = px1 - px0, py1 - py0, 4
    mask = Image.new("L", (w * k, h * k), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w * k - 1, h * k - 1), radius=h * k // 2, fill=255)
    img.paste(PILL, (px0, py0, px1, py1), mask.resize((w, h), Image.LANCZOS))


def main() -> None:
    BACKUP.mkdir(parents=True, exist_ok=True)
    for name in ["dashboard", "products", "categories", "catalog"]:
        path = SRC / f"{name}.png"
        backup = BACKUP / f"{name}.png"
        if not backup.exists():
            shutil.copy2(path, backup)
        img = Image.open(backup).convert("RGB")
        erase_chips(img)
        if name == "dashboard":
            for area, pill in DASHBOARD_VALUES:
                placeholder(img, area, pill)
        img.save(path)
        print("redacted", path.name)


if __name__ == "__main__":
    main()

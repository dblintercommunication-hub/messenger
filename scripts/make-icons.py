#!/usr/bin/env python3
"""Generate the PWA icons (public/icon-192.png, public/icon-512.png).

Requires Pillow: pip install pillow
Dark rounded square + cyan chat bubble with three dots.
"""
import os

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CYAN = (0, 200, 255, 255)
DARK = (14, 14, 19, 255)


def make_icon(size: int, path: str) -> None:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.22), fill=DARK)

    m = int(size * 0.20)
    d.rounded_rectangle([m, m, size - m, int(size * 0.66)], radius=int(size * 0.13), fill=CYAN)
    d.polygon(
        [
            (int(size * 0.34), int(size * 0.64)),
            (int(size * 0.30), int(size * 0.80)),
            (int(size * 0.46), int(size * 0.66)),
        ],
        fill=CYAN,
    )

    cy = int(size * 0.43)
    for dx in (-0.13, 0.0, 0.13):
        cx = int(size * 0.5 + size * dx)
        r = int(size * 0.045)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=DARK)

    img.save(path)
    print(f"wrote {path}")


if __name__ == "__main__":
    make_icon(192, os.path.join(ROOT, "public", "icon-192.png"))
    make_icon(512, os.path.join(ROOT, "public", "icon-512.png"))

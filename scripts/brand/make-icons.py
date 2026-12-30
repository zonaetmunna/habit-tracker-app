"""Draws the Habit Tracker app icon, adaptive icon, splash mark and favicon.

The mark is a progress ring that is almost closed, a check in the middle and an
amber dot where the ring ends (today's streak). Run from the repo root:

    python3 scripts/brand/make-icons.py

Needs Pillow. Output goes to assets/.
"""

import math
from pathlib import Path

from PIL import Image, ImageDraw

ACCENT = (47, 125, 91, 255)  # theme accent #2F7D5B
ACCENT_DARK = (93, 187, 138, 255)  # dark-mode accent #5DBB8A
STREAK = (217, 130, 43, 255)  # theme streak #D9822B
WHITE = (255, 255, 255, 255)
CLEAR = (0, 0, 0, 0)

SIZE = 1024
SS = 4  # supersampling factor for smooth edges
OUT = Path(__file__).resolve().parents[2] / "assets"


def draw_mark(canvas_size, mark_size, ring, check, dot, background=CLEAR):
    """Returns an RGBA image with the mark centred; mark_size is the ring's outer diameter."""
    big = canvas_size * SS
    img = Image.new("RGBA", (big, big), background)
    d = ImageDraw.Draw(img)
    cx = cy = big / 2
    stroke = mark_size * SS * 0.11
    r = (mark_size * SS - stroke) / 2

    # Ring: 300 degrees, starting at the top and running clockwise.
    start, sweep = -90, 300
    box = [cx - r - stroke / 2, cy - r - stroke / 2, cx + r + stroke / 2, cy + r + stroke / 2]
    d.arc(box, start, start + sweep, fill=ring, width=int(stroke))
    for angle in (start, start + sweep):
        a = math.radians(angle)
        px, py = cx + r * math.cos(a), cy + r * math.sin(a)
        d.ellipse([px - stroke / 2, py - stroke / 2, px + stroke / 2, py + stroke / 2], fill=ring)

    # Streak dot in the gap, just past the ring's end.
    a = math.radians(start + sweep + 30)
    px, py = cx + r * math.cos(a), cy + r * math.sin(a)
    dr = stroke * 0.62
    d.ellipse([px - dr, py - dr, px + dr, py + dr], fill=dot)

    # Check mark.
    s = r * 0.95
    pts = [(cx - s * 0.42, cy + s * 0.02), (cx - s * 0.10, cy + s * 0.34), (cx + s * 0.46, cy - s * 0.30)]
    cw = stroke * 1.05
    d.line(pts, fill=check, width=int(cw), joint="curve")
    for px, py in (pts[0], pts[-1]):
        d.ellipse([px - cw / 2, py - cw / 2, px + cw / 2, py + cw / 2], fill=check)

    return img.resize((canvas_size, canvas_size), Image.LANCZOS)


def main():
    OUT.mkdir(exist_ok=True)
    # iOS / legacy icon: full-bleed accent square, the OS rounds the corners.
    icon = draw_mark(SIZE, 600, WHITE, WHITE, STREAK, background=ACCENT)
    icon.convert("RGB").save(OUT / "icon.png", optimize=True)
    # Android adaptive foreground: keep the mark inside the 66% safe zone.
    draw_mark(SIZE, 520, WHITE, WHITE, STREAK).save(OUT / "adaptive-icon.png", optimize=True)
    # Android 13+ themed icon: one colour, the launcher tints it.
    draw_mark(SIZE, 520, WHITE, WHITE, WHITE).save(OUT / "adaptive-icon-monochrome.png", optimize=True)
    # Splash marks for light and dark backgrounds.
    draw_mark(SIZE, 760, ACCENT, ACCENT, STREAK).save(OUT / "splash-icon.png", optimize=True)
    draw_mark(SIZE, 760, ACCENT_DARK, ACCENT_DARK, STREAK).save(OUT / "splash-icon-dark.png", optimize=True)
    icon.resize((48, 48), Image.LANCZOS).save(OUT / "favicon.png", optimize=True)


if __name__ == "__main__":
    main()

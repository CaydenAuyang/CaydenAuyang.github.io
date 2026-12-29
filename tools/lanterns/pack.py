"""pack.py: crops the renders from render.mjs and writes the hero's lantern images.

    python3 tools/lanterns/pack.py [RAW_DIR]

public/world/lanterns.webp     the four sky lanterns side by side, each CELL_W x CELL_H
public/world/lantern-lamp.webp the lantern that opens into the photo
public/world/lantern-mask.png  its paper's silhouette: the shape the photo shows through
Every image is cropped to the paper's box, so CSS can size them to the same 1 : RATIO box.
"""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
RAW = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'tools/lanterns/out'
OUT = ROOT / 'public/world'
RATIO = 1.34  # height : width of the paper, as Hero.astro and hero-lantern.ts lay it out
CELL_W = 112
CELL_H = round(CELL_W * RATIO)
LAMP_W = 600
MASK_W = 300


def crop(name):
    color = Image.open(RAW / f'raw-{name}.png').convert('RGBA')
    mask = Image.open(RAW / f'raw-{name}-mask.png').convert('RGBA').getchannel('A')
    box = color.getchannel('A').getbbox()
    return color.crop(box), mask.crop(box)


names = ['amber', 'red', 'gold', 'orange']
sheet = Image.new('RGBA', (CELL_W * len(names), CELL_H), (0, 0, 0, 0))
for i, n in enumerate(names):
    c, _ = crop(n)
    sheet.paste(c.resize((CELL_W, CELL_H), Image.LANCZOS), (i * CELL_W, 0))
sheet.save(OUT / 'lanterns.webp', quality=86, method=6)

c, m = crop('lamp')
c.resize((LAMP_W, round(LAMP_W * RATIO)), Image.LANCZOS).save(OUT / 'lantern-lamp.webp', quality=86, method=6)
mm = Image.new('LA', m.size, (255, 0))
mm.putalpha(m)
mm.resize((MASK_W, round(MASK_W * RATIO)), Image.LANCZOS).save(OUT / 'lantern-mask.png', optimize=True)
for f in ['lanterns.webp', 'lantern-lamp.webp', 'lantern-mask.png']:
    print(f, (OUT / f).stat().st_size, 'bytes')

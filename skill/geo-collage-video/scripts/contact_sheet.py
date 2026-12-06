"""Numbered contact sheets of Geo's retro Canva elements (so a session can pick by id).
usage: python3 contact_sheet.py ASSETS_ELEMENTS_DIR OUT_DIR"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
idx = json.load(open(os.path.join(src, "elemente_atlas.json")))
atl = {}
items = sorted(idx.items(), key=lambda kv: (kv[1][0], kv[1][2], kv[1][1]))
cell, cols = 200, 8
font = ImageFont.load_default(size=26) if hasattr(ImageFont, "load_default") else None
pages = [items[i:i + 48] for i in range(0, len(items), 48)]
for p, page in enumerate(pages):
    rows = -(-len(page) // cols)
    sheet = Image.new("RGB", (cols * cell, rows * (cell + 34)), (225, 220, 210))
    d = ImageDraw.Draw(sheet)
    for k, (eid, (a, x, y, w, h)) in enumerate(page):
        if a not in atl: atl[a] = Image.open(os.path.join(src, f"elemente_atlas_{a}.png")).convert("RGBA")
        im = atl[a].crop((x, y, x + w, y + h)); im.thumbnail((cell - 16, cell - 16))
        cx, cy = (k % cols) * cell, (k // cols) * (cell + 34)
        sheet.paste(im, (cx + (cell - im.width) // 2, cy + 6 + (cell - 16 - im.height) // 2), im)
        d.text((cx + 8, cy + cell - 4), f"#{eid}", fill=(30, 30, 30), font=font)
    sheet.save(os.path.join(out, f"elements_sheet_{p}.jpg"), quality=80)
print(len(items), "elements,", len(pages), "sheets")

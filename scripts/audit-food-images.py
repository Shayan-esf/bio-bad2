"""Open every calorie-catalogue photo before it ships.

The catalogue once carried 66 Unsplash URLs and thirty of them showed something other than the
food: a barber for peanuts, a scuba diver for cuttlefish, a man on a beach for almonds, a
watermelon for honey. Nothing in the app could catch that — a 200 from images.unsplash.com is a
200 for any subject — so the check is a human looking at a contact sheet.

Run this after touching an `image` in
  api/modules/calories/data/{high_protein_foods,foods}.json
then add the id you kept to api/test/fixtures/food-image-credits.json with a line saying what the
photo shows; api/test/food-catalogue-images.test.js fails for any photo that is not recorded there.

    python scripts/audit-food-images.py

It downloads every URL at thumbnail size into the temp directory, prints a table, and writes
sheet-N.png contact sheets with the food id under each tile. Open them; delete the URL of anything
that does not depict that food.
"""
import json
import os
import tempfile
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from PIL import Image, ImageDraw

OUT = os.path.join(tempfile.gettempdir(), 'food-image-audit')
CATALOGUES = [
    ('hp', 'api/modules/calories/data/high_protein_foods.json'),
    ('fd', 'api/modules/calories/data/foods.json'),
]
CELL, LABEL, PAD, COLS = 210, 24, 6, 6


def entries():
    for prefix, path in CATALOGUES:
        for item in json.load(open(path, encoding='utf-8')):
            if item.get('image'):
                yield prefix, item['id'], item['nameFa'], item['image']


def fetch(entry):
    prefix, fid, name, url = entry
    dest = os.path.join(OUT, f'{prefix}-{fid}.jpg')
    if not os.path.exists(dest):
        small = url.replace('w=600', 'w=240').replace('w=800', 'w=240')
        try:
            req = urllib.request.Request(small, headers={'User-Agent': 'Mozilla/5.0 audit'})
            with urllib.request.urlopen(req, timeout=30) as res:
                blob = res.read()
        except Exception as exc:  # noqa: BLE001 - a dead URL is part of the audit
            return (prefix, fid, name, url, None, f'{type(exc).__name__}: {exc}')
        if not blob:
            return (prefix, fid, name, url, None, 'empty response')
        with open(dest, 'wb') as fh:
            fh.write(blob)
    try:
        with Image.open(dest) as img:
            img.verify()
    except Exception as exc:  # noqa: BLE001
        return (prefix, fid, name, url, None, f'unreadable: {exc}')
    return (prefix, fid, name, url, dest, 'ok')


def main():
    os.makedirs(OUT, exist_ok=True)
    rows = list(entries())
    print(f'{len(rows)} catalogue photos -> {OUT}\n')

    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(fetch, rows))

    for prefix, fid, name, url, dest, status in results:
        print(f'{status:<10} {prefix}-{fid:<24} {name[:34]:<36} {url}')

    ok = [r for r in results if r[4]]
    per_sheet = COLS * 5
    for start in range(0, len(ok), per_sheet):
        chunk = ok[start:start + per_sheet]
        sheet_rows = (len(chunk) + COLS - 1) // COLS
        sheet = Image.new(
            'RGB',
            (COLS * (CELL + PAD) + PAD, sheet_rows * (CELL + LABEL + PAD) + PAD),
            'white',
        )
        draw = ImageDraw.Draw(sheet)
        for idx, (prefix, fid, *_rest, dest, _status) in enumerate(chunk):
            cx = PAD + (idx % COLS) * (CELL + PAD)
            cy = PAD + (idx // COLS) * (CELL + LABEL + PAD)
            with Image.open(dest) as img:
                img = img.convert('RGB')
                img.thumbnail((CELL, CELL))
                sheet.paste(img, (cx + (CELL - img.width) // 2, cy + (CELL - img.height) // 2))
            draw.rectangle([cx, cy + CELL, cx + CELL, cy + CELL + LABEL], fill='black')
            draw.text((cx + 4, cy + CELL + 6), f'{prefix}-{fid}'[:30], fill='white')
        path = os.path.join(OUT, f'sheet-{start // per_sheet + 1}.png')
        sheet.save(path)
        print('sheet', path)

    broken = [r for r in results if r[5] != 'ok']
    if broken:
        print(f'\n{len(broken)} URL(s) did not answer — delete or replace them:')


if __name__ == '__main__':
    main()

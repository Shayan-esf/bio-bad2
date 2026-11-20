"""Trace the Novin Bank emblem into SVG path data.

Source: the bank's square logo (white background). The emblem is on the right of the lockup.
Alpha is derived from whiteness, the mask is padded by 2 px so every contour closes, and
marching squares + Ramer-Douglas-Peucker turns it into a small path set.
"""

from PIL import Image, ImageDraw
import math

SRC = r"D:\code\new-sport 2\.scratch\bank-logo\logo_square.jpg"
OUT_SVG = r"D:\code\new-sport 2\.scratch\bank-logo\mark.svg"
OUT_CHECK = r"D:\code\new-sport 2\.scratch\bank-logo\trace_check.png"


def alpha_mask(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    px = im.load()
    grid = [[0] * w for _ in range(h)]
    for y in range(h):
        row = grid[y]
        for x in range(w):
            r, g, b = px[x, y]
            # ink = anything meaningfully darker than white
            if min(r, g, b) < 205:
                row[x] = 1
    return grid, w, h


def emblem_crop(grid, w, h):
    """Right-most connected component = the emblem."""
    seen = [[False] * w for _ in range(h)]
    best = None
    for y in range(h):
        for x in range(w):
            if not grid[y][x] or seen[y][x]:
                continue
            stack = [(x, y)]
            seen[y][x] = True
            comp = []
            while stack:
                cx, cy = stack.pop()
                comp.append((cx, cy))
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < w and 0 <= ny < h and grid[ny][nx] and not seen[ny][nx]:
                            seen[ny][nx] = True
                            stack.append((nx, ny))
            xs = [p[0] for p in comp]
            if len(comp) > 500 and (best is None or max(xs) > best[0]):
                best = (max(xs), min(xs), min(p[1] for p in comp), max(p[1] for p in comp), comp)
    return best


def crop_grid(grid, box):
    x0, y0, x1, y1 = box
    return [[grid[y][x] for x in range(x0, x1)] for y in range(y0, y1)], x1 - x0, y1 - y0


def pad(grid, w, h, n=2):
    out = [[0] * (w + 2 * n) for _ in range(h + 2 * n)]
    for y in range(h):
        for x in range(w):
            out[y + n][x + n] = grid[y][x]
    return out, w + 2 * n, h + 2 * n


def marching_squares(g, w, h):
    segs = []
    for y in range(h - 1):
        for x in range(w - 1):
            tl, tr = g[y][x], g[y][x + 1]
            br, bl = g[y + 1][x + 1], g[y + 1][x]
            idx = tl * 8 + tr * 4 + br * 2 + bl
            if idx in (0, 15):
                continue
            t = (x + 0.5, float(y))
            r = (float(x + 1), y + 0.5)
            b = (x + 0.5, float(y + 1))
            l = (float(x), y + 0.5)
            table = {
                1: [(l, b)], 2: [(b, r)], 3: [(l, r)], 4: [(t, r)],
                5: [(t, r), (l, b)], 6: [(t, b)], 7: [(t, l)],
                8: [(t, l)], 9: [(t, b)], 10: [(t, l), (b, r)], 11: [(t, r)],
                12: [(l, r)], 13: [(b, r)], 14: [(l, b)],
            }
            segs.extend(table[idx])
    return segs


def chain(segs):
    def k(p):
        return (round(p[0] * 2) / 2, round(p[1] * 2) / 2)

    starts = {}
    for a, b in segs:
        starts.setdefault(k(a), []).append((a, b))
    loops = []
    used = set()
    for i, (a, b) in enumerate(segs):
        if i in used:
            continue
        loop = [a, b]
        used.add(i)
        cur = b
        while True:
            nxt = None
            for cand in starts.get(k(cur), []):
                j = segs.index(cand)
                if j not in used:
                    nxt = cand
                    used.add(j)
                    break
            if nxt is None:
                break
            cur = nxt[1]
            if k(cur) == k(a):
                break
            loop.append(cur)
        loops.append(loop)
    return loops


def rdp(points, eps):
    if len(points) < 3:
        return points
    x1, y1 = points[0]
    x2, y2 = points[-1]
    dmax, idx = 0.0, 0
    for i in range(1, len(points) - 1):
        x0, y0 = points[i]
        den = math.hypot(y2 - y1, x2 - x1) or 1.0
        d = abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1) / den
        if d > dmax:
            dmax, idx = d, i
    if dmax > eps:
        return rdp(points[: idx + 1], eps)[:-1] + rdp(points[idx:], eps)
    return [points[0], points[-1]]


def simplify_closed(poly, eps):
    cx = sum(p[0] for p in poly) / len(poly)
    cy = sum(p[1] for p in poly) / len(poly)
    far = max(range(len(poly)), key=lambda i: (poly[i][0] - cx) ** 2 + (poly[i][1] - cy) ** 2)
    rot = poly[far:] + poly[:far]
    return rdp(rot, eps)


grid, w, h = alpha_mask(SRC)
comp = emblem_crop(grid, w, h)
maxx, minx, miny, maxy, pixels = comp
print("emblem bbox", (minx, miny, maxx, maxy), "pixels", len(pixels))

x0, y0, x1, y1 = minx - 3, miny - 3, maxx + 4, maxy + 4
sub, sw, sh = crop_grid(grid, (x0, y0, x1, y1))
padded, pw, ph = pad(sub, sw, sh, 2)
segs = marching_squares(padded, pw, ph)
loops = chain(segs)
loops = [l for l in loops if len(l) > 20]
print("loops:", len(loops), [len(l) for l in loops])

def poly_area(poly):
    s = 0.0
    for i in range(len(poly)):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % len(poly)]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2.0

loops.sort(key=poly_area, reverse=True)
loops = loops[:3]
print('kept areas', [round(poly_area(l)) for l in loops])

paths = []
for loop in loops:
    simple = simplify_closed(loop, 0.9)
    # back to crop coordinates (padding + crop origin), origin at the emblem's top-left
    pts = [(round(x - 2, 1), round(y - 2, 1)) for x, y in simple]
    paths.append(pts)

allx = [p[0] for pts in paths for p in pts]
ally = [p[1] for pts in paths for p in pts]
ox, oy = min(allx), min(ally)
vw, vh = max(allx) - ox, max(ally) - oy
paths = [[(round(x - ox, 1), round(y - oy, 1)) for x, y in pts] for pts in paths]
svg_vb = (round(vw, 1), round(vh, 1))
print("viewBox", svg_vb, "points per path", [len(p) for p in paths])

d_parts = []
for pts in paths:
    d = "M" + " L".join(f"{x:g} {y:g}" for x, y in pts) + " Z"
    d_parts.append(d)
svg = (
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {svg_vb[0]:g} {svg_vb[1]:g}" '
    'fill="currentColor" aria-hidden="true">'
    + "".join(f'<path d="{d}" />' for d in d_parts)
    + "</svg>"
)
open(OUT_SVG, "w", encoding="utf-8").write(svg)
print("svg bytes", len(svg))

# --- visual check at 32 px: source vs traced ---
target_h = 32
scale = target_h / svg_vb[1]
tw, th = max(1, round(svg_vb[0] * scale)), target_h
src_small = Image.open(SRC).convert("RGB").crop((int(ox) + x0 + 2, int(oy) + y0 + 2,
                                                 int(ox) + x0 + 2 + int(svg_vb[0]),
                                                 int(oy) + y0 + 2 + int(svg_vb[1])))
src_small = src_small.resize((tw, th), Image.LANCZOS)

SS = 6
trace = Image.new("RGB", (tw * SS, th * SS), (255, 255, 255))
dr = ImageDraw.Draw(trace)
for pts in paths:
    dr.polygon([(x * scale * SS, y * scale * SS) for x, y in pts], fill=(88, 51, 129))
trace = trace.resize((tw, th), Image.LANCZOS)

sheet = Image.new("RGB", (tw * 2 + 16, th + 8), (220, 220, 220))
sheet.paste(src_small, (3, 4))
sheet.paste(trace, (tw + 12, 4))
sheet.resize(((tw * 2 + 16) * 10, (th + 8) * 10), Image.NEAREST).save(OUT_CHECK)
print("ok")

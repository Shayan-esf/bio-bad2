"""Marching-squares trace of the Novin Bank emblem -> SVG path data (+ a 32 px visual check)."""

from PIL import Image, ImageDraw
import math

SRC = r"D:\code\new-sport 2\.scratch\bank-logo\logo_full.png"
OUT_SVG = r"D:\code\new-sport 2\.scratch\bank-logo\mark.svg"
OUT_CHECK = r"D:\code\new-sport 2\.scratch\bank-logo\trace_check.png"
BOX = (945, 0, 1187, 219)  # emblem block inside the official logo
THRESH = 128


def load(path, box):
    im = Image.open(path).convert("RGBA").crop(box)
    a = im.getchannel("A")
    w, h = a.size
    px = a.load()
    return [[1 if px[x, y] >= THRESH else 0 for x in range(w)] for y in range(h)], w, h


def marching_squares(g, w, h):
    """Return closed loops of the 0.5-offset contour in pixel coordinates."""
    segs = []

    def mid_top(x, y):
        return (x + 0.5, float(y))

    def mid_right(x, y):
        return (float(x + 1), y + 0.5)

    def mid_bottom(x, y):
        return (x + 0.5, float(y + 1))

    def mid_left(x, y):
        return (float(x), y + 0.5)

    for y in range(h - 1):
        for x in range(w - 1):
            tl, tr = g[y][x], g[y][x + 1]
            br, bl = g[y + 1][x + 1], g[y + 1][x]
            idx = tl * 8 + tr * 4 + br * 2 + bl
            if idx in (0, 15):
                continue
            t, r, b, l = mid_top(x, y), mid_right(x, y), mid_bottom(x, y), mid_left(x, y)
            table = {
                1: [(l, b)],
                2: [(b, r)],
                3: [(l, r)],
                4: [(t, r)],
                5: [(t, r), (l, b)],
                6: [(t, b)],
                7: [(t, l)],
                8: [(t, l)],
                9: [(t, b)],
                10: [(t, l), (b, r)],
                11: [(t, r)],
                12: [(l, r)],
                13: [(b, r)],
                14: [(l, b)],
                15: [],
            }
            segs.extend(table[idx])

    def key(p):
        return (round(p[0] * 2) / 2, round(p[1] * 2) / 2)

    adj = {}
    for a, b in segs:
        adj.setdefault(key(a), []).append((a, b))
    loops = []
    used = set()
    for i, (a, b) in enumerate(segs):
        if i in used:
            continue
        loop = [a, b]
        used.add(i)
        cur = b
        while True:
            options = [s for s in adj.get(key(cur), []) if segs.index(s) not in used]
            if not options:
                break
            nxt = options[0]
            used.add(segs.index(nxt))
            cur = nxt[1]
            if key(cur) == key(a):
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
        num = abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1)
        den = math.hypot(y2 - y1, x2 - x1) or 1.0
        d = num / den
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
    rot.append(rot[0])
    return rdp(rot, eps)[:-1]


def fit_circle(poly):
    n = len(poly)
    sx = sum(p[0] for p in poly) / n
    sy = sum(p[1] for p in poly) / n
    r = sum(math.hypot(p[0] - sx, p[1] - sy) for p in poly) / n
    err = max(abs(math.hypot(p[0] - sx, p[1] - sy) - r) for p in poly)
    return sx, sy, r, err


g, w, h = load(SRC, BOX)
loops = marching_squares(g, w, h)
print("loops:", len(loops), [len(l) for l in loops])

parts = []
for loop in loops:
    sx, sy, r, err = fit_circle(loop)
    if err < 2.2 and r > 10:
        parts.append(("circle", (round(sx, 2), round(sy, 2), round(r, 2))))
        print(f"circle c=({sx:.1f},{sy:.1f}) r={r:.1f} err={err:.2f}")
    else:
        simple = simplify_closed(loop, 1.1)
        parts.append(("path", simple))
        print(f"path points={len(simple)} raw={len(loop)}")

svg_parts = []
for kind, data in parts:
    if kind == "circle":
        cx, cy, r = data
        svg_parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" />')
    else:
        d = "M" + " L".join(f"{round(x, 1):g} {round(y, 1):g}" for x, y in data) + " Z"
        svg_parts.append(f'<path d="{d}" />')

svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">' + "".join(svg_parts) + "</svg>"
open(OUT_SVG, "w", encoding="utf-8").write(svg)
print("svg bytes:", len(svg))

# --- visual check: original next to the traced geometry, both at 32 px ---
target_h = 32
scale = target_h / h
tw, th = max(1, round(w * scale)), target_h
orig = Image.open(SRC).convert("RGBA").crop(BOX)
bg = Image.new("RGBA", orig.size, (40, 18, 62, 255))
bg.alpha_composite(orig)
orig_small = bg.convert("RGB").resize((tw, th), Image.LANCZOS)

SS = 4
trace = Image.new("RGB", (tw * SS, th * SS), (40, 18, 62))
d = ImageDraw.Draw(trace)
for kind, data in parts:
    if kind == "circle":
        cx, cy, r = data
        d.ellipse([(cx - r) * scale * SS, (cy - r) * scale * SS, (cx + r) * scale * SS, (cy + r) * scale * SS],
                  fill=(255, 255, 255))
    else:
        d.polygon([(x * scale * SS, y * scale * SS) for x, y in data], fill=(255, 255, 255))
trace = trace.resize((tw, th), Image.LANCZOS)

sheet = Image.new("RGB", (tw * 2 + 18, th + 8), (24, 12, 36))
sheet.paste(orig_small, (3, 4))
sheet.paste(trace, (tw + 15, 4))
sheet.resize(((tw * 2 + 18) * 8, (th + 8) * 8), Image.NEAREST).save(OUT_CHECK)
print("check sheet:", sheet.size)

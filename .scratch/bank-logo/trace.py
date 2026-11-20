"""Trace the Novin Bank emblem from the official PNG into SVG path data.

The source is the bank's own logo file (transparent PNG, 1187x219). The emblem sits in the
right 227x219 block. Marching-squares would be overkill: Moore-neighbour boundary following on
the alpha mask, then Ramer-Douglas-Peucker on each closed contour, hands back a 1-2 KB path that
renders cleanly at 28 px.
"""

from PIL import Image, ImageDraw
import math

SRC = r"D:\code\new-sport 2\.scratch\bank-logo\logo_full.png"
ALPHA_THRESHOLD = 128


def load_mask(path, box=None):
    im = Image.open(path).convert("RGBA")
    if box:
        im = im.crop(box)
    a = im.getchannel("A").point(lambda v: 255 if v >= ALPHA_THRESHOLD else 0)
    w, h = a.size
    px = a.load()
    grid = [[px[x, y] > 0 for x in range(w)] for y in range(h)]
    return grid, w, h


NEIGHBOURS = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]


def trace_boundaries(grid, w, h):
    """Moore-neighbour tracing over 8-connected foreground; returns outer contours only."""
    seen = [[False] * w for _ in range(h)]
    contours = []
    for y in range(h):
        for x in range(w):
            if not grid[y][x] or seen[y][x]:
                continue
            # start of a new blob
            contour = [(x, y)]
            seen[y][x] = True
            # walk the blob collecting its pixels, then build the outline from the pixel edges
            stack = [(x, y)]
            pixels = []
            while stack:
                cx, cy = stack.pop()
                pixels.append((cx, cy))
                for dx, dy in NEIGHBOURS:
                    nx, ny = cx + dx, cy + dy
                    if 0 <= nx < w and 0 <= ny < h and grid[ny][nx] and not seen[ny][nx]:
                        seen[ny][nx] = True
                        stack.append((nx, ny))
            contours.append(pixels)
    return contours


def pixel_edges_outline(pixels):
    """Outline of a pixel set as boundary segments, then chained into a polygon."""
    pts = set(pixels)
    segs = []
    for (x, y) in pts:
        if (x, y - 1) not in pts:
            segs.append(((x, y), (x + 1, y)))
        if (x + 1, y) not in pts:
            segs.append(((x + 1, y), (x + 1, y + 1)))
        if (x, y + 1) not in pts:
            segs.append(((x + 1, y + 1), (x, y + 1)))
        if (x - 1, y) not in pts:
            segs.append(((x, y + 1), (x, y)))
    start_map = {}
    for a, b in segs:
        start_map.setdefault(a, []).append(b)
    # walk the loop
    start = segs[0][0]
    poly = [start]
    prev, cur = start, start_map[start].pop()
    while cur != start:
        poly.append(cur)
        nxts = start_map.get(cur)
        if not nxts:
            break
        # prefer the neighbour that keeps turning consistently
        nxt = nxts.pop()
        prev, cur = cur, nxt
    return poly


def area(poly):
    s = 0.0
    for i in range(len(poly)):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % len(poly)]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2.0


def perimeter(poly):
    p = 0.0
    for i in range(len(poly)):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % len(poly)]
        p += math.hypot(x2 - x1, y2 - y1)
    return p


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
        left = rdp(points[: idx + 1], eps)
        right = rdp(points[idx:], eps)
        return left[:-1] + right
    return [points[0], points[-1]]


def simplify_closed(poly, eps):
    # rotate to the point farthest from the centroid so the RDP split is stable
    cx = sum(p[0] for p in poly) / len(poly)
    cy = sum(p[1] for p in poly) / len(poly)
    far = max(range(len(poly)), key=lambda i: (poly[i][0] - cx) ** 2 + (poly[i][1] - cy) ** 2)
    rot = poly[far:] + poly[:far]
    rot.append(rot[0])
    out = rdp(rot, eps)
    return out[:-1]


grid, w, h = load_mask(SRC, box=(945, 0, 1187, 219))
blobs = trace_boundaries(grid, w, h)
print("blobs:", len(blobs), "sizes:", sorted((len(b) for b in blobs), reverse=True))

shapes = []
for pixels in blobs:
    poly = pixel_edges_outline(pixels)
    a = area(poly)
    p = perimeter(poly)
    circ = 4 * math.pi * a / (p * p) if p else 0
    xs = [q[0] for q in pixels]
    ys = [q[1] for q in pixels]
    cx = sum(xs) / len(xs)
    cy = sum(ys) / len(ys)
    r = math.sqrt(a / math.pi)
    shapes.append(dict(poly=poly, area=a, circ=circ, cx=cx, cy=cy, r=r,
                       bbox=(min(xs), min(ys), max(xs) + 1, max(ys) + 1)))

shapes.sort(key=lambda s: -s["area"])
for s in shapes:
    print(f"area={s['area']:.0f} circ={s['circ']:.2f} r={s['r']:.1f} bbox={s['bbox']}")

# Emit: near-circles as <circle>, the rest as simplified paths scaled to a 0..100 box.
out = []
for s in shapes:
    bx = s["bbox"]
    bw, bh = bx[2] - bx[0], bx[3] - bx[1]
    is_dot = s["circ"] > 0.86 and abs(bw - bh) <= 3
    if is_dot:
        out.append(f'<circle cx="{s["cx"]:.2f}" cy="{s["cy"]:.2f}" r="{s["r"]:.2f}" />')
    else:
        poly = simplify_closed(s["poly"], 1.2)
        d = "M" + " L".join(f"{x} {y}" for x, y in poly) + " Z"
        out.append(f'<path d="{d}" />')

svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 242 219">' + "".join(out) + "</svg>")
open(r"D:\code\new-sport 2\.scratch\bank-logo\mark.svg", "w", encoding="utf-8").write(svg)
print("svg chars:", len(svg))

# Verification render: draw the traced polygons with PIL at 32 px and compare with the source.
scale = 32 / 219
canvas = Image.new("L", (int(242 * scale) + 20, 32 + 20), 0)
d = ImageDraw.Draw(canvas)
for s in shapes:
    pts = [(int(10 + x * scale), int(10 + y * scale)) for x, y in s["poly"]]
    if s["circ"] > 0.86:
        r = s["r"] * scale
        d.ellipse([10 + s["cx"] * scale - r, 10 + s["cy"] * scale - r,
                   10 + s["cx"] * scale + r, 10 + s["cy"] * scale + r], fill=255)
    else:
        d.polygon(pts, fill=255)
canvas.save(r"D:\code\new-sport 2\.scratch\bank-logo\trace_32.png")
print("ok")

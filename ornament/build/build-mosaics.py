"""Generate the two mosaic border tiles (Byzantine, Early Islamic) as individual tesserae.

Run: python3 ornament/build/build-mosaics.py

Laid the way a mosaicist works:
1. The motif first, in rows that follow its curves (opus vermiculatum).
2. One or two rows of background colour hugging the motif's outline (andamento).
3. The rest of the background in straight rows with staggered joints and uneven widths
   (opus tessellatum), never a graph-paper grid.

Each tessera is hand-cut: an irregular quadrilateral, sometimes with a chipped corner.
Each sits at its own height in the mortar, so it catches the light differently. The SVG
filter reads that height from the tessera's alpha, so alpha is height here, not transparency.
"""
import math
import random
from pathlib import Path

W, H = 192, 48
S = H / 18                       # tessera pitch: 18 rows
COLS = round(W / S)
OUT = Path(__file__).parent.parent / "border"
GREY = "0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1"
HEIGHTS = (0.62, 0.74, 0.86, 1.0)  # how proud of the mortar each tessera sits


def offset_row(fn, period, off):
    """Points spaced ~S apart along curve y=fn(x) shifted `off` along its normal, periodic in x."""
    pts, x, step = [], -2 * period, 0.02
    while x < W + 2 * period:
        y, dy = fn(x), (fn(x + 0.01) - fn(x - 0.01)) / 0.02
        n = math.hypot(1, dy)
        pts.append((x - dy / n * off, y + off / n, math.atan2(dy, 1)))
        x += step
    # arc length of one period, so spacing repeats exactly every period
    per = round(period / step)
    length = sum(math.dist(pts[i][:2], pts[i + 1][:2]) for i in range(per))
    spacing = length / max(1, round(length / S))
    out, acc, nxt = [], 0.0, 0.0
    for a, b in zip(pts, pts[1:]):
        if acc >= nxt:
            out.append(a)
            nxt += spacing
        acc += math.dist(a[:2], b[:2])
    return out


def ring(cx, cy, r, count):
    return [(cx + r * math.cos(t), cy + r * math.sin(t), t + math.pi / 2)
            for t in (2 * math.pi * i / count for i in range(count))]


class Mosaic:
    def __init__(self, name):
        self.name, self.pieces, self.rnd, self.cells = name, [], random.Random(name), {}

    def _near(self, x, y, gap):
        """Is any motif or contour piece within `gap` of (x, y)? Wraps across the tile edge."""
        cx, cy = int(x // S), int(y // S)
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                for px, py in self.cells.get(((cx + i) % COLS, cy + j), ()):
                    dx = abs(x - px)
                    if math.hypot(min(dx, W - dx), y - py) < gap:
                        return True
        return False

    def lay(self, x, y, angle, key, width=1.0, gap=0.72, course=False):
        x = x % W if x % W < W else 0.0   # -1e-15 % W rounds to W
        if not (S * 0.4 <= y <= H - S * 0.4) or self._near(x, y, gap * S):
            return
        self.pieces.append((x, y, angle, key, width))
        if course:
            return  # straight-row pieces are spaced by their row; only the motif blocks them
        self.cells.setdefault((int(x // S) % COLS, int(y // S)), []).append((x, y))

    def contour(self, fn, period, off, key, keep=lambda x, y: True):
        """A row of background colour that follows the motif's outline."""
        for x, y, ang in offset_row(fn, period, off):
            if 0 <= x < W and keep(x, y):
                self.lay(x, y, ang, key, gap=0.8)

    def courses(self, design):
        """Fill what is left in straight rows: uneven widths, joints staggered row to row."""
        rnd = self.rnd
        for r in range(round(H / S)):
            y = (r + 0.5) * S + rnd.uniform(-0.1, 0.1)
            widths = [rnd.uniform(0.75, 1.25) for _ in range(COLS)]
            k = W / sum(widths)                       # each row spans exactly one tile, so it repeats
            x = rnd.uniform(0, S)
            for w in widths:
                w *= k
                key = design((x + w / 2) % W, y)
                if key:
                    self.lay(x + w / 2, y, rnd.uniform(-0.03, 0.03), key, width=w / S, gap=0.7, course=True)
                x += w

    def svg(self, palette, spread, grout, credit, mottle=0.28, glint=False):
        assert self.pieces and all(0 <= x < W and 0 <= y <= H for x, y, *_ in self.pieces), self.name
        rnd, paths = self.rnd, {}
        for x, y, angle, key, width in self.pieces:
            lo, hi = spread.get(key, (0.86, 1.08))
            colour = shade(palette[key], lo + (hi - lo) * round(rnd.random() * 5) / 5)
            height = rnd.choice(HEIGHTS)
            hw = (S * width - 0.32) / 2 * rnd.uniform(0.9, 1.04)
            hh = (S - 0.32) / 2 * rnd.uniform(0.9, 1.04)
            a = angle + math.radians(rnd.uniform(-5, 5))
            corners = [(sx * hw + rnd.uniform(-0.16, 0.16) * S / 2, sy * hh + rnd.uniform(-0.16, 0.16) * S / 2)
                       for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            if rnd.random() < 0.22:              # a chipped corner
                i = rnd.randrange(4)
                (ax, ay), (bx, by), (cx, cy) = corners[i - 1], corners[i], corners[(i + 1) % 4]
                t = rnd.uniform(0.18, 0.32)
                corners[i:i + 1] = [(bx + (ax - bx) * t, by + (ay - by) * t), (bx + (cx - bx) * t, by + (cy - by) * t)]
            # copies across both tile edges keep the repeat seamless
            for shift in (-W, 0, W):
                if not (-4 < x + shift < W + 4):
                    continue
                pts = ["%.2f %.2f" % (x + shift + ox * math.cos(a) - oy * math.sin(a),
                                      y + ox * math.sin(a) + oy * math.cos(a)) for ox, oy in corners]
                paths.setdefault((colour, height), []).append("M" + "L".join(pts) + "Z")
        body = "\n".join('    <path fill="%s" fill-opacity="%s" d="%s"/>' % (c, h, "".join(d))
                         for (c, h), d in sorted(paths.items()))
        shine = ""
        if glint:  # gold and glass, each piece tilted its own way, flash at different angles
            shine = ('\n      <feSpecularLighting in="height" surfaceScale="3" specularConstant="1" specularExponent="18" lighting-color="#fff4d0" result="spec">'
                     '<feDistantLight azimuth="235" elevation="35"/></feSpecularLighting>'
                     '\n      <feComposite in="lit" in2="spec" operator="arithmetic" k2="1" k3="0.5" result="lit"/>')
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
  <!-- {credit} Generated by build-mosaics.py; edit that, not this file. -->
  <defs>
    <!-- Tessera alpha encodes its height in the mortar (see build-mosaics.py), not transparency. -->
    <filter id="set" filterUnits="userSpaceOnUse" x="-4" y="0" width="{W + 8}" height="{H}" color-interpolation-filters="sRGB">
      <feComponentTransfer in="SourceAlpha" result="mask"><feFuncA type="linear" slope="40"/></feComponentTransfer>
      <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1" result="colour"/>
      <!-- uneven fractured faces: fine noise only, so the light shows grain, not contour lines -->
      <feTurbulence x="0" y="0" width="{W}" height="{H}" type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" stitchTiles="stitch"/><feTile/>
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="pits"/>
      <feComposite in="SourceAlpha" in2="pits" operator="arithmetic" k2="1" k3="0.09"/>
      <feGaussianBlur stdDeviation="0.28" result="height"/>
      <feDiffuseLighting in="height" surfaceScale="1.5" diffuseConstant="1" lighting-color="#fff" result="light">
        <feDistantLight azimuth="225" elevation="50"/>
      </feDiffuseLighting>
      <!-- mottling inside each piece of stone or glass -->
      <feTurbulence x="0" y="0" width="{W}" height="{H}" type="fractalNoise" baseFrequency="0.45" numOctaves="3" seed="8" stitchTiles="stitch"/><feTile/>
      <feColorMatrix type="matrix" values="{GREY}" result="mottle"/>
      <feComposite in="colour" in2="mottle" operator="arithmetic" k2="1" k3="{mottle}" k4="{-mottle / 2}" result="stone"/>
      <feComposite in="stone" in2="light" operator="arithmetic" k1="1.0" k2="0.3" result="lit"/>{shine}
      <feComposite in="lit" in2="mask" operator="in" result="tiles"/>
      <!-- each tessera shades the recessed grout beside it -->
      <feGaussianBlur in="mask" stdDeviation="0.6"/>
      <feOffset dx="0.35" dy="0.45"/>
      <feComponentTransfer result="shadow"><feFuncA type="linear" slope="0.55"/></feComponentTransfer>
      <feMerge><feMergeNode in="shadow"/><feMergeNode in="tiles"/></feMerge>
    </filter>
    <filter id="grout" filterUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4" stitchTiles="stitch"/>
      <feColorMatrix type="matrix" values="{GREY}" result="g"/>
      <feComposite in="SourceGraphic" in2="g" operator="arithmetic" k2="1" k3="0.45" k4="-0.225"/>
    </filter>
  </defs>
  <rect width="{W}" height="{H}" fill="{grout}" filter="url(#grout)"/>
  <g filter="url(#set)">
{body}
  </g>
</svg>
'''
        (OUT / f"{self.name}-border.svg").write_text(svg)


def shade(hex_colour, f):
    c = [int(hex_colour[i:i + 2], 16) for i in (1, 3, 5)]
    return "#%02x%02x%02x" % tuple(max(0, min(255, round(v * f))) for v in c)


def seg_dist(px, py, ax, ay, bx, by):
    vx, vy = bx - ax, by - ay
    t = max(0, min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)))
    return math.hypot(px - ax - t * vx, py - ay - t * vy)


def in_field(x, y):
    """Inside the band between the two coloured rules at top and bottom."""
    return 2 * S < y < H - 2 * S


# --- Byzantine: two-strand guilloche (Mount Nebo), period 48 -------------------------------
K = 2 * math.pi / 48
strand = {"a": lambda x: 24 - 9 * math.sin(K * x), "b": lambda x: 24 + 9 * math.sin(K * x)}


def strand_dist(name, x, y):
    sign = -1 if name == "a" else 1
    slope = sign * 9 * K * math.cos(K * x)
    return abs(y - strand[name](x)) / math.sqrt(1 + slope * slope)


def top_strand(x):
    phase = x % 48
    return "a" if min(phase, 48 - phase) < 12 else "b"   # a over at the edges, b in the middle


byz = Mosaic("byzantine")
eyes = [(cx + 48 * k, 24) for k in range(4) for cx in (12, 36)]
for ex, ey in eyes:
    byz.lay(ex, ey, 0, "slate")
for name in ("a", "b"):
    other = "b" if name == "a" else "a"
    for off, key in ((-1.5 * S, "slate"), (-0.5 * S, name), (0.5 * S, name + "-light"), (1.5 * S, "slate")):
        for x, y, ang in offset_row(strand[name], 48, off):
            # skip where the other strand passes over this one
            if top_strand(x) == other and strand_dist(other, x, y) < 2.0 * S:
                continue
            if 0 <= x < W:
                byz.lay(x, y, ang, key, gap=0.6)
for ex, ey in eyes:                                     # background rings round each eye
    for p in ring(ex, ey, S * 1.02, 6):
        byz.lay(*p, "cream", gap=0.6)
for name in ("a", "b"):                                 # one cream row hugging each strand
    for off in (-2.5 * S, 2.5 * S):
        byz.contour(strand[name], 48, off, "cream", keep=in_field)


def byz_field(x, y):
    row = int(y // S)
    if row in (0, 17):
        return "slate"
    if row in (1, 16):
        return "red"
    if min(strand_dist("a", x, y), strand_dist("b", x, y)) < 1.5 * S:
        return None   # inside a strand: leave a gap rather than drop cream into it
    return "cream"


byz.courses(byz_field)
byz.svg({"slate": "#3e4a55", "red": "#9b4a3c", "cream": "#e6dbc0",
         "a": "#cf9a45", "a-light": "#e8c27c", "b": "#b46356", "b-light": "#d4907f"},
        {"cream": (0.86, 1.04), "slate": (0.82, 1.12)}, "#b0a58e",
        "Byzantine border: two-strand guilloche in stone tesserae. After inspiration/byzantine/border-1.jpg (Mount Nebo mosaic, Deror Avi, CC BY-SA 3.0).",
        mottle=0.32)


# --- Early Islamic: Mshatta zig-zag with rosettes, Dome of the Rock gold and green ---------
def zig(x):
    p = x % 48
    return 42 - 36 * p / 24 if p < 24 else 6 + 36 * (p - 24) / 24


def zig_dist(x, y):
    p = x % 48
    return min(seg_dist(p, y, 0, 42, 24, 6), seg_dist(p, y, 24, 6, 48, 42), seg_dist(p, y, -24, 6, 0, 42))


ei = Mosaic("early-islamic")
rosettes = [(cx + 48 * k, cy) for k in range(4) for cx, cy in ((0, 18.5), (24, 29.5))]
for rx, ry in rosettes:
    ei.lay(rx, ry, 0, "pearl")
    for p in ring(rx, ry, S * 1.05, 6):
        ei.lay(*p, "red", gap=0.5)
    for p in ring(rx, ry, S * 2.1, 12):
        ei.lay(*p, "gold", gap=0.5)
for off, key in ((-S, "gold"), (0, "pearl"), (S, "gold")):
    for x, y, ang in offset_row(zig, 48, off):
        if 0 <= x < W:
            ei.lay(x, y, ang, key, gap=0.8)
for rx, ry in rosettes:                                 # green ring round each rosette
    for p in ring(rx, ry, S * 3.1, 18):
        if in_field(*p[:2]):
            ei.lay(*p, "green", gap=0.75)
for off in (-2.1 * S, 2.1 * S):                         # green rows hugging the zig-zag
    ei.contour(zig, 48, off, "green", keep=in_field)


def ei_field(x, y):
    row = int(y // S)
    if row in (0, 17):
        return "gold"
    if zig_dist(x, y) < 1.4 * S:
        return None
    return "green"


ei.courses(ei_field)
ei.svg({"gold": "#d2a842", "pearl": "#e9e6da", "red": "#9e3a2e", "green": "#336847"},
       {"gold": (0.62, 1.22), "green": (0.76, 1.14), "pearl": (0.86, 1.06)}, "#6b6650",
       "Early Islamic border: Mshatta zig-zag and rosettes set in glass and gold tesserae. Motif after inspiration/early-islamic/border-2.jpg (Mshatta facade, José Luiz, CC BY-SA 4.0); colour after the Dome of the Rock inner mosaics.",
       mottle=0.2, glint=True)

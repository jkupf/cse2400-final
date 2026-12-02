"""Generate the six landmark vignettes: small isometric drawings that can share one map.

Run: python3 ornament/build/build-vignettes.py

All six use the same projection, unit and orientation so they can sit together on the Old City map:
+x runs east and +y runs south, so the visible walls are the south face (lit, light from the top left,
as on the borders) and the east face (in shade). Every material has three tones: top, lit side, shade side.
Footprints are compressed (the Temple Mount is not 80 times the Sabil), but doors, windows and storeys
keep one size throughout, which is what makes them read as one scale.
"""
import math
import random
from pathlib import Path

W, H = 240, 200
U = 3.0                                  # px per model unit, shared by every vignette
C = math.cos(math.radians(30))
OUT = Path(__file__).parent.parent / "vignette"
LINE, DARK = "#4a3d2c", "#3b2f22"
REVEAL = "#a48d66"                       # the lit sill and jamb seen inside a recessed opening
SUN = (0.35, -0.2)                       # ground offset of a shadow per unit of height: light from the south-west, above
JOINT = "#4f4028"

MAT = {                                  # top, lit (south), shade (east)
    "stone":    ("#efe4c8", "#e3d2ab", "#b8a37c"),
    "herodian": ("#ecdfbf", "#e0cda3", "#b39d74"),   # meleke, a little warmer: --herodian-ground
    "marble":   ("#f4efe4", "#e7dfcf", "#bdb3a0"),
    "mosaic":   ("#4f9a78", "#2f6b4f", "#1f4a37"),
    "gold":     ("#f3d47a", "#d6a83e", "#9a7426"),
    "lead":     ("#cfd1cc", "#a9aca8", "#7c807d"),
    "tile":     ("#cf7656", "#ad5236", "#7e3a27"),
    "black":    ("#5a5753", "#3a3836", "#262524"),
    "red":      ("#c0624d", "#9a3b2c", "#6e2a1f"),
}
TEX = {"stone": "ashlar", "herodian": "drafted", "marble": "slab", "mosaic": "tesserae",
       "lead": "seams", "tile": "pantile", "red": "ashlar", "black": "ashlar"}
TONE = {}                                # colour -> material, so a face drawn in a material's tone gets its texture
for _m, _tones in MAT.items():
    for _c in _tones:
        TONE.setdefault(_c, _m)


def P(x, y, z):
    """Isometric drawing: 30-degree axes, no foreshortening. Linear, so it also maps directions."""
    return (x - y) * C * U, (x + y) * 0.5 * U - z * U


def d2(pts):
    return "M" + "L".join("%.2f %.2f" % p for p in pts) + "Z"


# --- materials: overlays in model units (1 unit is about a metre), drawn on the face's own plane -------------

def ashlar(w, rows, lengths, seed, draft=0.0):
    """Courses of dressed blocks. Each row closes on the tile width; a block that starts left of 0 is drawn again
    one tile over, so the pattern wraps. draft > 0 gives each block a Herodian drafted margin and a raised boss."""
    rnd, out, t = random.Random(seed), [], 0.0
    for h in rows:
        ls = []
        while sum(ls) < w:
            ls.append(rnd.uniform(*lengths))
        ls = [L * w / sum(ls) for L in ls]
        x = -rnd.uniform(0, ls[0])
        for L in ls:
            ink, a = rnd.choice((("#fff", rnd.uniform(0, 0.16)), ("#000", rnd.uniform(0, 0.09))))
            for ox in (x, x + w):
                b = f'<rect x="{ox:.2f}" y="{t:.2f}" width="{L:.2f}" height="{h:.2f}" fill="{ink}" fill-opacity="{a:.2f}"/>'
                if draft:
                    b += (f'<rect x="{ox + draft:.2f}" y="{t + draft:.2f}" width="{L - 2 * draft:.2f}" height="{h - 2 * draft:.2f}" '
                          f'fill="#fff" fill-opacity=".16"/>'
                          f'<path d="M{ox + draft:.2f} {t + draft:.2f}h{L - 2 * draft:.2f}" stroke="#000" stroke-opacity=".12" stroke-width=".06"/>')
                b += (f'<path d="M{ox:.2f} {t + h - 0.1:.2f}h{L:.2f}" stroke="#fff" stroke-opacity=".3" stroke-width=".07"/>'   # lit arris under the joint
                      f'<path d="M{ox:.2f} {t:.2f}V{t + h:.2f}H{ox + L:.2f}" fill="none" stroke="{JOINT}" stroke-opacity=".5" stroke-width=".09"/>')
                out.append(b)
            x += L
        t += h
    return w, t, "".join(out)


def tesserae(seed, n=10, c=0.22):
    """Glass cubes in rows, each a little off in tone, with the odd gold cube catching the light."""
    rnd, out = random.Random(seed), []
    for i in range(n):
        for j in range(n):
            r = rnd.random()
            ink, a = ("#f3d47a", 0.6) if r < 0.08 else ("#fff", rnd.uniform(0, 0.2)) if r < 0.55 else ("#000", rnd.uniform(0, 0.2))
            out.append(f'<rect x="{i * c + 0.02:.2f}" y="{j * c + 0.02:.2f}" width="{c - 0.04:.2f}" height="{c - 0.04:.2f}" fill="{ink}" fill-opacity="{a:.2f}"/>')
    grid = "".join(f'<path d="M{k * c:.2f} 0V{n * c:.2f}M0 {k * c:.2f}H{n * c:.2f}"/>' for k in range(n))
    return n * c, n * c, "".join(out) + f'<g stroke="#10261b" stroke-opacity=".35" stroke-width=".04">{grid}</g>'


def slab(seed):
    """Marble revetment: big thin slabs, barely-there joints, a few soft veins."""
    w, h, body = ashlar(7, (2.2, 2.2), (2.4, 4), seed)
    rnd = random.Random(seed)
    veins = "".join(f'<path d="M{rnd.uniform(0, w):.2f} 0Q{rnd.uniform(0, w):.2f} {h / 2:.2f} {rnd.uniform(0, w):.2f} {h:.2f}" '
                     f'fill="none" stroke="#6b6250" stroke-opacity=".14" stroke-width=".05"/>' for _ in range(4))
    return w, h, body.replace('stroke-opacity=".5"', 'stroke-opacity=".22"') + veins


def seams(seed):
    """Lead sheeting: standing seams down the slope, each with a lit edge, and a dull mottled patina."""
    rnd = random.Random(seed)
    mott = "".join(f'<rect x="{rnd.uniform(0, 1.6):.2f}" y="{rnd.uniform(0, 3):.2f}" width="{rnd.uniform(.3, .9):.2f}" height="{rnd.uniform(.2, .7):.2f}" '
                   f'fill="{rnd.choice(("#fff", "#000"))}" fill-opacity="{rnd.uniform(.03, .1):.2f}"/>' for _ in range(6))
    return 1.6, 3, mott + '<path d="M0 0V3" stroke="#000" stroke-opacity=".3" stroke-width=".08"/><path d="M.08 0V3" stroke="#fff" stroke-opacity=".35" stroke-width=".05"/>'


PATTERNS = {
    "ashlar": ashlar(12, (1.2, 1.2, 1.2), (1.6, 3.4), 11),
    "drafted": ashlar(16, (1.4, 1.4, 1.4), (2.6, 5.5), 4, draft=0.2),     # Herodian courses run about 1.1 m
    "slab": slab(5),
    "tesserae": tesserae(8),
    "seams": seams(3),
    "script": (1.6, 1, '<rect width="1.6" height="1" fill="#000" fill-opacity=".08"/>'      # carved thuluth band: tall shafts over sweeping strokes
               '<g fill="none" stroke="#3b2f22" stroke-opacity=".55" stroke-width=".07" stroke-linecap="round">'
               '<path d="M.2 .2V.85M.45 .2V.8M1.05 .2V.85M1.3 .25V.75"/><path d="M.1 .25Q.6 .05 .9 .3T1.55 .22"/><path d="M.6 .5q.15 .15 .3 0"/></g>'
               '<path d="M0 .04H1.6M0 .96H1.6" stroke="#fff" stroke-opacity=".3" stroke-width=".06"/>'),
    "pantile": (0.7, 0.9, '<rect width=".14" height=".9" fill="#000" fill-opacity=".22"/><rect x=".34" width=".12" height=".9" fill="#fff" fill-opacity=".2"/>'
                          '<path d="M0 0H.7" stroke="#000" stroke-opacity=".28" stroke-width=".07"/>'),
}

DEFS = {   # screen-space defs, in px
    "ao": '<linearGradient id="§ao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/>'
          '<stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1f12" stop-opacity=".2"/></linearGradient>',
    "soft": '<filter id="§soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".45"/></filter>',
    "ground": '<filter id="§ground" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter>',
    "carve": '<pattern id="§carve" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">'
             '<g fill="none" stroke="#5a4a32" stroke-opacity=".45" stroke-width=".35"><circle cx="2" cy="2" r="1.5"/><path d="M0 2Q2 .4 4 2M2 0v4"/></g></pattern>',
    "grain": '<filter id="§grain" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">'
             '<feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="7" result="n"/>'
             '<feColorMatrix in="n" values="0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .1  -1.2 0 0 0 .55" result="pit"/>'
             '<feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="2" result="m"/>'
             '<feColorMatrix in="m" values="0 0 0 0 .32  0 0 0 0 .25  0 0 0 0 .14  0 -.9 0 0 .44" result="weather"/>'
             '<feMerge result="both"><feMergeNode in="pit"/><feMergeNode in="weather"/></feMerge>'
             '<feComposite in="both" in2="SourceAlpha" operator="in" result="onstone"/>'
             '<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="onstone"/></feMerge></filter>',
}


def dome_gradient(mat):
    t, lit, sh = MAT[mat]
    hot = {"gold": "#fff3c4", "lead": "#eef0ec"}.get(mat, t)
    return (f'<radialGradient id="§dome-{mat}" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="{hot}"/><stop offset=".22" stop-color="{t}"/>'
            f'<stop offset=".55" stop-color="{lit}"/><stop offset=".88" stop-color="{sh}"/><stop offset="1" stop-color="{lit}"/></radialGradient>')


# --- small geometry ---------------------------------------------------------------------------------------------

def sub(a, b):
    return tuple(p - q for p, q in zip(a, b))


def dot(a, b):
    return sum(p * q for p, q in zip(a, b))


def unit(a):
    n = math.sqrt(dot(a, a))
    return tuple(p / n for p in a)


def cross2(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def hull(pts):
    """Convex hull, counter-clockwise (monotone chain)."""
    pts = sorted(set(pts))
    lo, hi = [], []
    for p in pts:
        while len(lo) >= 2 and cross2(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(hi) >= 2 and cross2(hi[-2], hi[-1], p) <= 0:
            hi.pop()
        hi.append(p)
    return lo[:-1] + hi[:-1]


def clip(poly, window):
    """Sutherland-Hodgman: the part of poly inside a convex window."""
    window = hull(window)
    for a, b in zip(window, window[1:] + window[:1]):
        src, poly = poly, []
        for p, q in zip(src, src[1:] + src[:1]):
            pin, qin = cross2(a, b, p) >= 0, cross2(a, b, q) >= 0
            if pin:
                poly.append(p)
            if pin != qin:
                dp, dq = cross2(a, b, p), cross2(a, b, q)
                k = dp / (dp - dq)
                poly.append((p[0] + k * (q[0] - p[0]), p[1] + k * (q[1] - p[1])))
        if not poly:
            break
    return poly


def inside(pt, window):
    w = hull(window)
    return all(cross2(a, b, pt) >= 0 for a, b in zip(w, w[1:] + w[:1]))


def ring(cx, cy, r, n=16):
    return [(cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n)) for k in range(n)]


class Scene:
    def __init__(self):
        self.out, self.pts, self.n = [], [], 0
        self.used, self.surfaces = set(), []

    def poly(self, pts3, fill, sw=0.4, stroke=LINE, tex=None, ao=False, extra=""):
        pts = [P(*p) for p in pts3]
        self.pts += pts
        if len({round(p[2], 6) for p in pts3}) == 1:          # a horizontal face: something may cast a shadow on it
            self.surfaces.append((pts3[0][2], [p[:2] for p in pts3]))
        self.out.append(f'<path d="{d2(pts)}" fill="{fill}"{extra}/>')
        if tex:
            self.texture(pts3, tex)
        if ao:
            self.used.add("ao")
            self.out.append(f'<path d="{d2(pts)}" fill="url(#§ao)"/>')
        if sw:
            self.out.append(f'<path d="{d2(pts)}" fill="none" stroke="{stroke}" stroke-opacity=".6" stroke-width="{sw}" stroke-linejoin="round"/>')

    def texture(self, pts3, tex):
        """Lay a material pattern onto a planar face: work in the face's own (s, t) axes, then map them to the screen."""
        p0 = pts3[0]
        u1 = unit(sub(pts3[1], p0))
        e2 = sub(pts3[-1], p0)
        e2 = sub(e2, tuple(dot(e2, u1) * q for q in u1))
        if dot(e2, e2) < 1e-9:
            return                                             # a face with no height (the last stair step)
        u2 = unit(e2)
        loc = [(dot(sub(p, p0), u1), dot(sub(p, p0), u2)) for p in pts3]
        if abs(sum(cross2((0, 0), a, b) for a, b in zip(loc, loc[1:] + loc[:1]))) / 2 < 1.5:
            return                                             # too small to read, and it keeps the file light
        (ox, oy), (a, b), (c, d) = P(*p0), P(*u1), P(*u2)
        self.used.add(tex)
        self.out.append(f'<path transform="matrix({a:.4f} {b:.4f} {c:.4f} {d:.4f} {ox:.2f} {oy:.2f})" d="{d2(loc)}" fill="url(#§{tex})"/>')

    def shadow(self, foot, z, h):
        """A cast shadow on the horizontal surface at height z that the footprint stands on (or on the ground)."""
        pts = hull(foot + [(x + SUN[0] * h, y + SUN[1] * h) for x, y in foot])
        if z > 1e-6:
            c = (sum(p[0] for p in foot) / len(foot), sum(p[1] for p in foot) / len(foot))
            surf = next((s for zz, s in reversed(self.surfaces) if abs(zz - z) < 1e-6 and inside(c, s)), None)
            if surf is None:
                return
            pts = clip(pts, surf)
            if len(pts) < 3:
                return
        kind = "soft" if z > 1e-6 else "ground"
        self.used.add(kind)
        self.out.append(f'<path d="{d2([P(x, y, z) for x, y in pts])}" fill="#2a1f12" fill-opacity="{".3" if z else ".16"}" filter="url(#§{kind})"/>')

    def line(self, pts3, stroke=LINE, sw=0.4):
        pts = [P(*p) for p in pts3]
        self.out.append(f'<path d="M{"L".join("%.1f %.1f" % p for p in pts)}" fill="none" stroke="{stroke}" stroke-width="{sw}"/>')

    def box(self, x, y, z, w, d, h, mat, shadow=True):
        t, lit, sh = MAT[mat]
        tex = TEX.get(mat)
        if shadow:
            self.shadow([(x, y), (x + w, y), (x + w, y + d), (x, y + d)], z, h)
        self.poly([(x, y + d, z), (x + w, y + d, z), (x + w, y + d, z + h), (x, y + d, z + h)], lit, tex=tex, ao=h > 1.5)    # south
        self.poly([(x + w, y, z), (x + w, y + d, z), (x + w, y + d, z + h), (x + w, y, z + h)], sh, tex=tex, ao=h > 1.5)     # east
        self.poly([(x, y, z + h), (x + w, y, z + h), (x + w, y + d, z + h), (x, y + d, z + h)], t, tex=tex)
        if w >= 2:                                                       # the lit arris where top meets south face
            self.line([(x, y + d, z + h), (x + w, y + d, z + h)], "#fffaf0", 0.35)

    def gable(self, x, y, z, w, d, h, mat):
        """Pitched roof with its ridge running east-west."""
        t, lit, sh = MAT[mat]
        m = y + d / 2
        self.poly([(x, m, z + h), (x + w, m, z + h), (x + w, y + d, z), (x, y + d, z)], t, tex=TEX.get(mat))
        self.poly([(x + w, y, z), (x + w, y + d, z), (x + w, m, z + h)], sh, tex=TEX.get(mat))
        self.line([(x, m, z + h), (x + w, m, z + h)], "#fffaf0", 0.4)

    def prism(self, cx, cy, z, r, n, h, mat, rot=0.0, top=True):
        """Regular n-gon prism; only the faces turned toward the viewer (+x+y) are drawn."""
        t, lit, sh = MAT[mat]
        a = [rot + 2 * math.pi * k / n for k in range(n + 1)]
        v = [(cx + r * math.cos(q), cy + r * math.sin(q)) for q in a]
        self.shadow(v[:-1], z, h)
        faces = []
        for k in range(n):
            m = (a[k] + a[k + 1]) / 2
            if math.cos(m) + math.sin(m) > 1e-9:
                faces.append((v[k], v[k + 1], lit if math.sin(m) >= math.cos(m) else sh))
        for (x0, y0), (x1, y1), fill in faces:
            self.poly([(x0, y0, z), (x1, y1, z), (x1, y1, z + h), (x0, y0, z + h)], fill, tex=TEX.get(mat), ao=h > 1.5)
        if top:
            self.poly([(x, y, z + h) for x, y in v[:-1]], t, tex=TEX.get(mat))
        return faces

    def on_face(self, a, b, z, shape, fill, sw=0.4, tex=None):
        """Draw a 2D shape (s along the wall from a to b, t up from z) onto a vertical wall.
        A DARK shape is an opening: drawn recessed, with its lit sill and jamb showing inside."""
        (ax, ay), (bx, by) = a, b
        L = math.dist(a, b)
        ux, uy = (bx - ax) / L, (by - ay) / L

        def at(s, t):
            return ax + ux * s, ay + uy * s, z + t
        if fill != DARK:
            self.poly([at(s, t) for s, t in shape], fill, sw, tex=tex or TEX.get(TONE.get(fill)))
            return
        hole = [at(s, t) for s, t in shape]
        depth = min(0.3, 0.2 * (max(s for s, _ in shape) - min(s for s, _ in shape)))
        self.poly(hole, REVEAL, sw)
        self.n += 1
        self.out.append(f'<clipPath id="§hole{self.n}"><path d="{d2([P(*p) for p in hole])}"/></clipPath>')
        self.out.append(f'<path d="{d2([P(*at(s + depth, t + depth * 1.2)) for s, t in shape])}" fill="{DARK}" clip-path="url(#§hole{self.n})"/>')

    def dome(self, cx, cy, z, r, h, mat, ribs=0, carve=False):
        """A dome on a circular base: front half of the base ellipse, then the silhouette up and over."""
        self.shadow(ring(cx, cy, r), z, h)
        sx, sy = P(cx, cy, z)
        R, b, ry = 1.2247 * r * U, 0.7071 * r * U, 1.2247 * r * U * h / r
        self.pts += [(sx - R, sy), (sx + R, sy), (sx, sy - ry), (sx, sy + b)]
        d = f"M{sx - R:.1f} {sy:.1f}A{R:.1f} {b:.1f} 0 0 0 {sx + R:.1f} {sy:.1f}A{R:.1f} {ry:.1f} 0 0 0 {sx - R:.1f} {sy:.1f}Z"
        self.n += 1
        cid = f"§dome{self.n}"
        self.used.add(f"dome-{mat}")
        self.out.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        self.out.append(f'<path d="{d}" fill="url(#§dome-{mat})"/>')
        if carve:                                 # the Sabil's dome is carved all over in arabesque
            self.used.add("carve")
            self.out.append(f'<path d="{d}" fill="url(#§carve)"/>')
        for k in range(ribs):                     # ribs or lead seams on the visible half, rim to crown
            q = math.radians(-45 + 180 * (k + 0.5) / ribs)
            rim = P(cx + r * math.cos(q), cy + r * math.sin(q), z)
            mid = P(cx + 0.85 * r * math.cos(q), cy + 0.85 * r * math.sin(q), z + 0.7 * h)
            self.out.append(f'<path d="M{rim[0]:.1f} {rim[1]:.1f}Q{mid[0]:.1f} {mid[1]:.1f} {sx:.1f} {sy - ry:.1f}" fill="none" stroke="{LINE}" stroke-opacity=".5" stroke-width="0.35" clip-path="url(#{cid})"/>')
        self.out.append(f'<path d="{d}" fill="none" stroke="{LINE}" stroke-opacity=".6" stroke-width="0.45"/>')
        return sx, sy - ry

    def finial(self, top, h=2.2):
        x, y = top
        self.pts.append((x, y - h * U))
        self.out.append(f'<path d="M{x:.1f} {y:.1f}V{y - h * U:.1f}" stroke="{LINE}" stroke-width="0.8"/>'
                        f'<circle cx="{x:.1f}" cy="{y - h * U * 0.55:.1f}" r="1.1" fill="{MAT["gold"][1]}" stroke="{LINE}" stroke-width="0.3"/>')

    def merlon(self, x, y, z, mat="stone"):
        """A 1x1 merlon with the pointed cap of Suleiman's walls."""
        t, lit, sh = MAT[mat]
        self.box(x, y, z, 1, 1, 1.3, mat)
        apex = (x + 0.5, y + 0.5, z + 2.1)
        self.poly([(x, y + 1, z + 1.3), (x + 1, y + 1, z + 1.3), apex], lit)
        self.poly([(x + 1, y + 1, z + 1.3), (x + 1, y, z + 1.3), apex], sh)

    def svg(self, name, label, credit):
        xs, ys = [p[0] for p in self.pts], [p[1] for p in self.pts]
        assert max(xs) - min(xs) <= W - 8 and max(ys) - min(ys) <= H - 8, (name, max(xs) - min(xs), max(ys) - min(ys))
        dx, dy = (W - max(xs) - min(xs)) / 2, H - 4 - max(ys)      # centred, standing on the same ground line
        defs = [DEFS["grain"]]
        for key in sorted(self.used):
            if key in PATTERNS:
                pw, ph, body = PATTERNS[key]
                defs.append(f'<pattern id="§{key}" width="{pw:.2f}" height="{ph:.2f}" patternUnits="userSpaceOnUse">{body}</pattern>')
            elif key.startswith("dome-"):
                defs.append(dome_gradient(key[5:]))
            else:
                defs.append(DEFS[key])
        body = "\n    ".join(self.out)
        doc = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{label}">
  <!-- {credit} Generated by build-vignettes.py; edit that, not this file. -->
  <defs>{"".join(defs)}</defs>
  <g transform="translate({dx:.1f} {dy:.1f})" filter="url(#§grain)">
    {body}
  </g>
</svg>
'''
        (OUT / f"{name}-vignette.svg").write_text(doc.replace("§", name + "-"))    # ids carry the era, so vignettes can share one page


def arch(s, w, h, point=0.0, steps=8):
    """Outline of an arched opening w wide and h tall, left jamb at s. point > 0 gives a pointed arch."""
    a = w / 2
    e = point * a
    R = a + e
    spring = h - math.sqrt(R * R - e * e)
    top = math.acos(-e / R) if e else math.pi / 2
    left = [(s + a + e + R * math.cos(math.pi - (math.pi - top) * i / steps), spring + R * math.sin(math.pi - (math.pi - top) * i / steps)) for i in range(steps + 1)]
    right = [(2 * s + w - x, t) for x, t in reversed(left)]
    return [(s, 0)] + left + right[1:] + [(s + w, 0)]


def rect2(s, t, w, h):
    return [(s, t), (s + w, t), (s + w, t + h), (s, t + h)]


def herodian():
    v = Scene()
    v.box(0, 0, 0, 46, 30, 7, "herodian")                                # the platform, in drafted-margin ashlar
    for s in (13, 15.6):                                                 # Double Gate
        v.on_face((0, 30), (46, 30), 0, arch(s, 2, 3.4), DARK)
    for s in (27, 29.6, 32.2):                                           # Triple Gate
        v.on_face((0, 30), (46, 30), 0, arch(s, 2, 3.4), DARK)
    v.box(2, 1, 7, 42, 3, 2.6, "marble")                                 # north portico
    v.box(1, 4, 7, 3, 22, 2.6, "marble")                                 # west portico
    v.box(16, 9, 7, 15, 11, 2.4, "stone")                                # inner court wall
    v.box(19, 11, 9.4, 7, 7, 8, "marble")                                # sanctuary
    v.box(26, 10, 9.4, 2.2, 9, 10, "marble")                             # porch, facing east
    v.on_face((28.2, 10), (28.2, 19), 9.4, arch(3.4, 2.2, 5), MAT["gold"][1])
    v.box(43, 4, 7, 3, 22, 2.6, "marble")                                # east portico
    v.box(2, 26, 7, 41, 3.5, 4, "marble")                                # Royal Stoa
    for k in range(14):
        v.on_face((2, 29.5), (43, 29.5), 7, rect2(1.2 + 2.9 * k, 0, 0.9, 2.6), DARK)
    v.gable(2, 26, 11, 41, 3.5, 1.6, "tile")
    v.svg("herodian", "Herodian vignette: the Temple Mount platform and its southern wall",
          "Herodian vignette: the Temple Mount platform, Royal Stoa, porticoes and sanctuary, from the south-east. "
          "After inspiration/herodian/vignette-1.jpg (Holyland Model of Jerusalem, Temple Mount).")


def byzantine():
    v = Scene()
    v.box(-2, 1, 0, 44, 20, 0.6, "stone")                                # paved court
    v.prism(8, 11, 0.6, 8, 16, 9, "stone", top=False)                    # Anastasis rotunda
    for k in range(16):                                                  # ring of clerestory windows on the facets
        q0, q1 = 2 * math.pi * k / 16, 2 * math.pi * (k + 1) / 16
        m = (q0 + q1) / 2
        if math.cos(m) + math.sin(m) > 0.2:
            a, b = (8 + 8 * math.cos(q0), 11 + 8 * math.sin(q0)), (8 + 8 * math.cos(q1), 11 + 8 * math.sin(q1))
            v.on_face(a, b, 6, arch(1.1, 0.9, 1.8), DARK)
    v.prism(8, 11, 9.6, 8.4, 16, 0.6, "marble")               # cornice
    v.finial(v.dome(8, 11, 10.2, 7.6, 7.2, "gold"), 1.8)
    v.box(18, 5, 0.6, 22, 12, 8, "stone")                                # Constantine's basilica
    for k in range(6):
        v.on_face((18, 17), (40, 17), 0.6, arch(2 + 3.4 * k, 1.4, 5.6), DARK)
    v.gable(18, 5, 8.6, 22, 12, 3.4, "tile")
    for s in (2.2, 5.3, 8.4):                                            # three doors to the Cardo
        v.on_face((40, 5), (40, 17), 0.6, arch(s, 1.4, 2.8), DARK)
    for k in range(3):                                                   # steps down to the Cardo
        v.box(40 + k, 7, 0, 1, 8, 0.6 - 0.2 * k, "marble")
    v.svg("byzantine", "Byzantine vignette: the Holy Sepulchre rotunda and basilica",
          "Byzantine vignette: the Anastasis rotunda under a gold dome, with Constantine's basilica opening east to the Cardo, as on the Madaba map. "
          "After inspiration/byzantine/vignette-1.jpg (Madaba map, Jerusalem) and vignette-2.jpg (Adomnan's plan of the Holy Sepulchre).")


def early_islamic():
    v = Scene()
    v.box(0, 0, 0, 38, 38, 2.4, "stone")                                 # the raised platform
    for k in range(5):                                                   # stairs up its south side
        v.box(15, 38 + k, 0, 8, 1, 2.4 - 0.48 * (k + 1), "stone")
    cx = cy = 19
    r = 12 / math.cos(math.pi / 8)                                       # circumradius of a 24-wide octagon
    faces = v.prism(cx, cy, 2.4, r, 8, 7, "marble", rot=math.pi / 8, top=False)
    for a, b, _ in faces:
        L = math.dist(a, b)
        v.on_face(a, b, 6.2, rect2(0, 0, L, 3.2), MAT["mosaic"][1] if _ == MAT["marble"][1] else MAT["mosaic"][2], 0.3)
        for k in range(5):
            v.on_face(a, b, 6.6, arch(0.9 + k * (L - 1.8) / 5 + 0.3, 1, 2), DARK, 0.3)
        v.on_face(a, b, 2.4, arch(L / 2 - 1.2, 2.4, 3.2), DARK)
    v.poly([(cx + r * math.cos(math.pi / 8 + k * math.pi / 4), cy + r * math.sin(math.pi / 8 + k * math.pi / 4), 9.4) for k in range(8)], MAT["lead"][0])   # lead roof
    v.prism(cx, cy, 9.4, 5.4, 20, 5, "mosaic", top=False)                # drum
    for k in range(20):
        q0, q1 = 2 * math.pi * k / 20, 2 * math.pi * (k + 1) / 20
        m = (q0 + q1) / 2
        if math.cos(m) + math.sin(m) > 0.2 and k % 2 == 0:
            a, b = (cx + 5.4 * math.cos(q0), cy + 5.4 * math.sin(q0)), (cx + 5.4 * math.cos(q1), cy + 5.4 * math.sin(q1))
            v.on_face(a, b, 11, arch(0.35, 1, 2.2), DARK, 0.3)
    v.finial(v.dome(cx, cy, 14.4, 5.4, 6.4, "gold"), 2.6)
    v.svg("early-islamic", "Early Islamic vignette: the Dome of the Rock on its platform",
          "Early Islamic vignette: the Dome of the Rock, octagon, drum and gold dome on the raised platform, in Umayyad marble and glass mosaic. "
          "Proportions after inspiration/early-islamic/vignette-1.jpg (Dehio and von Bezold, section); setting after vignette-2.jpg (aerial of the Haram).")


def crusader():
    v = Scene()
    v.prism(6, -6, 0, 7, 16, 15, "stone", top=False)                     # rotunda drum behind
    v.dome(6, -6, 15, 6.6, 5.6, "lead", ribs=12)
    v.box(-8, -1, 0, 7, 8, 20, "stone")                                  # bell-tower stub
    for t in (8, 14):
        v.on_face((-8, 7), (-1, 7), t, arch(2.5, 2, 3.4, 0.2), DARK)
    v.box(-8.4, -1.4, 20, 7.8, 8.8, 0.8, "stone")
    v.box(0, 0, 0, 22, 10, 15, "stone")                                  # the south facade block
    for s in (5, 12.4):                                                  # twin portals and the windows above them
        v.on_face((0, 10), (22, 10), 0, arch(s - 0.8, 5.4, 7.6, 0.18), MAT["stone"][2], 0.4)
        v.on_face((0, 10), (22, 10), 0, arch(s - 0.4, 4.6, 7, 0.18), MAT["stone"][0], 0.3)      # moulded archivolt
        for c in (s - 0.55, s + 3.85):                                   # the clustered marble columns of the jambs
            v.on_face((0, 10), (22, 10), 0, rect2(c, 0, 0.5, 5.2), MAT["marble"][0], 0.3)
        v.on_face((0, 10), (22, 10), 0, arch(s, 3.8, 6.4, 0.18), DARK)
        v.on_face((0, 10), (22, 10), 9.2, arch(s - 0.4, 4.6, 5.4, 0.18), MAT["stone"][2], 0.3)
        v.on_face((0, 10), (22, 10), 9.2, arch(s + 0.4, 3, 4.6, 0.18), DARK)
    v.on_face((0, 10), (22, 10), 7.8, rect2(0, 0, 22, 0.6), MAT["stone"][0], 0.3)   # cornice between storeys
    v.on_face((12.4, 10), (22, 10), 0, rect2(0, 0, 3.8, 6.4), MAT["stone"][1], 0.4)  # the right portal, walled up since 1187
    v.box(-0.4, -0.4, 15, 22.8, 10.8, 0.8, "stone")
    v.svg("crusader", "Crusader vignette: the Holy Sepulchre south facade",
          "Crusader vignette: the Holy Sepulchre's south facade, two storeys of paired pointed arches, the bell-tower stub and the rotunda dome behind. "
          "After inspiration/crusader/vignette-1.jpg (Holy Sepulchre south facade, xiquinhosilva, CC BY 2.0).")


def mamluk():
    v = Scene()
    v.box(-4, -4, 0, 18, 18, 0.6, "stone")                               # paving of the Haram
    v.box(0, 0, 0.6, 10, 10, 1, "stone")                                 # step
    v.box(0.6, 0.6, 1.6, 8.8, 8.8, 9, "stone")                           # the cistern house
    south, east = ((0.6, 9.4), (9.4, 9.4)), ((9.4, 9.4), (9.4, 0.6))
    for a, b in (south, east):
        v.on_face(a, b, 1.6, rect2(3, 0, 2.8, 4.4), DARK)                # grilled window
        for k in range(1, 4):                                            # bronze grille, gone green
            v.on_face(a, b, 1.6, rect2(3 + 0.7 * k - 0.05, 0, 0.12, 4.4), "#3f6b4c", 0.2)
        v.on_face(a, b, 1.6, rect2(3, 2.1, 2.8, 0.12), "#3f6b4c", 0.2)
        for k in range(4):                                               # ablaq courses
            fill = MAT["red"][1 if a == south[0] else 2] if k % 2 else MAT["stone"][1 if a == south[0] else 2]
            v.on_face(a, b, 6.8 + 0.6 * k, rect2(0, 0, 8.8, 0.6), fill, 0.2)
        v.on_face(a, b, 9.5, rect2(0, 0, 8.8, 1), MAT["stone"][1 if a == south[0] else 2], 0.3, tex="script")   # inscription band
    for cx, cy in ((0.6, 9.4), (9.4, 9.4), (9.4, 0.6)):                   # carved colonnettes on the corners
        v.box(cx - 0.3, cy - 0.3, 1.6, 0.6, 0.6, 9, "marble", shadow=False)
    v.box(0.2, 0.2, 10.6, 9.6, 9.6, 0.5, "stone")                        # projecting cornice
    v.prism(5, 5, 11.1, 3.6, 8, 1.2, "stone", rot=math.pi / 8)           # zone of transition
    for a, b, _ in v.prism(5, 5, 12.3, 3.1, 8, 2.8, "stone", rot=math.pi / 8, top=False):    # drum, an arch in each face
        v.on_face(a, b, 12.6, arch(0.75, 0.9, 1.9), DARK, 0.25)
    v.finial(v.dome(5, 5, 15.1, 3.1, 4.2, "stone", ribs=9, carve=True), 2.4)
    v.svg("mamluk", "Mamluk vignette: the Sabil of Qaitbay",
          "Mamluk vignette: the Sabil of Qaitbay, square cistern house in ablaq courses, octagonal drum and carved stone dome. "
          "After inspiration/mamluk/vignette-1.jpg and vignette-2.jpg (Sabil of Qaitbay).")


def ottoman():
    v = Scene()
    front = 8

    def wall(x, w, h):
        v.box(x, 4, 0, w, 4, h, "stone")
        for k in range(int(w / 2)):                                      # back row of merlons, then front
            v.merlon(x + 2 * k + 0.5, 4, h)
        for k in range(int(w / 2)):
            v.merlon(x + 2 * k + 0.5, front - 1, h)

    wall(0, 16, 10)
    v.box(16, 0, 0, 16, 8, 13, "stone")                                  # gate block with its towers
    v.on_face((16, front), (32, front), 0, arch(5, 6, 9, 0.25), MAT["stone"][2], 0.4)   # relieving arch
    v.on_face((16, front), (32, front), 0, arch(6, 4, 7.2, 0.25), DARK)
    for k in range(8):
        v.merlon(16.5 + 2 * k, 0, 13)
    for k in range(3):                                                   # east edge, then the front row over it
        v.merlon(31, 2 * k + 0.5, 13)
    for k in range(8):
        v.merlon(16.5 + 2 * k, front - 1, 13)
    for tx in (16, 28):                                                  # the two towers that flank the gate
        v.box(tx, front, 0, 4, 2.5, 14.5, "stone", shadow=tx == 28)
        v.on_face((tx, front + 2.5), (tx + 4, front + 2.5), 6, rect2(1.8, 0, 0.4, 2.2), DARK, 0.2)
        for k in range(2):
            v.merlon(tx + 0.5 + 2 * k, front + 1.5, 14.5)
        v.box(tx + 1.1, front + 2.5, 11.4, 1.8, 0.8, 1.8, "stone")       # box machicolation
        v.on_face((tx + 1.1, front + 3.3), (tx + 2.9, front + 3.3), 11.4, rect2(0.5, 0.3, 0.8, 0.7), DARK, 0.2)
    wall(32, 16, 10)
    for k in range(2):
        v.merlon(47, 4 + 2 * k + 0.5, 10)
    for s in (5, 11):
        v.on_face((0, front), (16, front), 5, rect2(s, 0, 0.5, 2.4), DARK, 0.2)
        v.on_face((32, front), (48, front), 5, rect2(s, 0, 0.5, 2.4), DARK, 0.2)
    v.svg("ottoman", "Ottoman vignette: the Damascus Gate in Suleiman's wall",
          "Ottoman vignette: the Damascus Gate and a stretch of Suleiman's wall with pointed merlons, seen from inside the city like the rest of the map. "
          "After inspiration/ottoman/vignette-1.jpg (Damascus Gate) and vignette-2.jpg (the wall circuit from the air, Matson collection).")


if __name__ == "__main__":
    # self-check: east and south axes are mirror images, and a vertical unit is one unit tall
    assert abs(P(1, 0, 0)[0] + P(0, 1, 0)[0]) < 1e-9 and P(1, 0, 0)[1] == P(0, 1, 0)[1] and P(0, 0, 1)[1] == -U
    # shadows: a hull, clipped to the surface it falls on, never spills past it
    assert len(hull([(0, 0), (1, 0), (1, 1), (0, 1), (0.5, 0.5)])) == 4
    cut = clip([(-1, -1), (3, -1), (3, 3), (-1, 3)], [(0, 0), (2, 0), (2, 2), (0, 2)])
    assert sorted((round(x, 6), round(y, 6)) for x, y in cut) == [(0, 0), (0, 2), (2, 0), (2, 2)]
    for build in (herodian, byzantine, early_islamic, crusader, mamluk, ottoman):
        build()

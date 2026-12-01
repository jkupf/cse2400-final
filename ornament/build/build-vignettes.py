"""Generate the six landmark vignettes: small isometric drawings that can share one map.

Run: python3 ornament/build/build-vignettes.py

All six use the same projection, unit and orientation so they can sit together on the Old City map:
+x runs east and +y runs south, so the visible walls are the south face (lit, light from the top left,
as on the borders) and the east face (in shade). Every material has three tones: top, lit side, shade side.
Footprints are compressed (the Temple Mount is not 80 times the Sabil), but doors, windows and storeys
keep one size throughout, which is what makes them read as one scale.
"""
import math
from pathlib import Path

W, H = 240, 200
U = 3.0                                  # px per model unit, shared by every vignette
C = math.cos(math.radians(30))
OUT = Path(__file__).parent.parent / "vignette"
LINE, DARK = "#4a3d2c", "#3b2f22"

MAT = {                                  # top, lit (south), shade (east)
    "stone":  ("#efe4c8", "#e3d2ab", "#b8a37c"),
    "marble": ("#f4efe4", "#e7dfcf", "#bdb3a0"),
    "mosaic": ("#4f9a78", "#2f6b4f", "#1f4a37"),
    "gold":   ("#f3d47a", "#d6a83e", "#9a7426"),
    "lead":   ("#cfd1cc", "#a9aca8", "#7c807d"),
    "tile":   ("#cf7656", "#ad5236", "#7e3a27"),
    "black":  ("#5a5753", "#3a3836", "#262524"),
    "red":    ("#c0624d", "#9a3b2c", "#6e2a1f"),
}


def P(x, y, z):
    """Isometric drawing: 30-degree axes, no foreshortening."""
    return (x - y) * C * U, (x + y) * 0.5 * U - z * U


class Scene:
    def __init__(self):
        self.out, self.pts, self.n = [], [], 0

    def poly(self, pts3, fill, sw=0.5, stroke=LINE):
        pts = [P(*p) for p in pts3]
        self.pts += pts
        self.out.append(f'<path d="M{"L".join("%.1f %.1f" % p for p in pts)}Z" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>')

    def line(self, pts3, stroke=LINE, sw=0.4):
        pts = [P(*p) for p in pts3]
        self.out.append(f'<path d="M{"L".join("%.1f %.1f" % p for p in pts)}" fill="none" stroke="{stroke}" stroke-width="{sw}"/>')

    def box(self, x, y, z, w, d, h, mat):
        t, lit, sh = MAT[mat]
        self.poly([(x, y + d, z), (x + w, y + d, z), (x + w, y + d, z + h), (x, y + d, z + h)], lit)    # south
        self.poly([(x + w, y, z), (x + w, y + d, z), (x + w, y + d, z + h), (x + w, y, z + h)], sh)     # east
        self.poly([(x, y, z + h), (x + w, y, z + h), (x + w, y + d, z + h), (x, y + d, z + h)], t)

    def gable(self, x, y, z, w, d, h, mat):
        """Pitched roof with its ridge running east-west."""
        t, lit, sh = MAT[mat]
        m = y + d / 2
        self.poly([(x, m, z + h), (x + w, m, z + h), (x + w, y + d, z), (x, y + d, z)], t)
        self.poly([(x + w, y, z), (x + w, y + d, z), (x + w, m, z + h)], sh)

    def prism(self, cx, cy, z, r, n, h, mat, rot=0.0, top=True):
        """Regular n-gon prism; only the faces turned toward the viewer (+x+y) are drawn."""
        t, lit, sh = MAT[mat]
        a = [rot + 2 * math.pi * k / n for k in range(n + 1)]
        v = [(cx + r * math.cos(q), cy + r * math.sin(q)) for q in a]
        faces = []
        for k in range(n):
            m = (a[k] + a[k + 1]) / 2
            if math.cos(m) + math.sin(m) > 1e-9:
                faces.append((v[k], v[k + 1], lit if math.sin(m) >= math.cos(m) else sh))
        for (x0, y0), (x1, y1), fill in faces:
            self.poly([(x0, y0, z), (x1, y1, z), (x1, y1, z + h), (x0, y0, z + h)], fill)
        if top:
            self.poly([(x, y, z + h) for x, y in v[:-1]], t)
        return [f for f in faces]

    def on_face(self, a, b, z, shape, fill, sw=0.4):
        """Draw a 2D shape (s along the wall from a to b, t up from z) onto a vertical wall."""
        (ax, ay), (bx, by) = a, b
        L = math.dist(a, b)
        ux, uy = (bx - ax) / L, (by - ay) / L
        self.poly([(ax + ux * s, ay + uy * s, z + t) for s, t in shape], fill, sw)

    def dome(self, cx, cy, z, r, h, mat, ribs=0):
        """A dome on a circular base: front half of the base ellipse, then the silhouette up and over."""
        t, lit, sh = MAT[mat]
        sx, sy = P(cx, cy, z)
        R, b, ry = 1.2247 * r * U, 0.7071 * r * U, 1.2247 * r * U * h / r
        self.pts += [(sx - R, sy), (sx + R, sy), (sx, sy - ry), (sx, sy + b)]
        d = f"M{sx - R:.1f} {sy:.1f}A{R:.1f} {b:.1f} 0 0 0 {sx + R:.1f} {sy:.1f}A{R:.1f} {ry:.1f} 0 0 0 {sx - R:.1f} {sy:.1f}Z"
        self.n += 1
        cid = f"dome{self.n}"
        self.out.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        self.out.append(f'<path d="{d}" fill="{sh}"/>')
        self.out.append(f'<g clip-path="url(#{cid})"><ellipse cx="{sx - 0.3 * R:.1f}" cy="{sy - 0.3 * ry:.1f}" rx="{R:.1f}" ry="{ry + b:.1f}" fill="{lit}"/>'
                        f'<ellipse cx="{sx - 0.4 * R:.1f}" cy="{sy - 0.62 * ry:.1f}" rx="{0.28 * R:.1f}" ry="{0.22 * ry:.1f}" fill="{t}"/></g>')
        for k in range(ribs):                     # carved ribs on the visible half, rim to crown
            q = math.radians(-45 + 180 * (k + 0.5) / ribs)
            rim = P(cx + r * math.cos(q), cy + r * math.sin(q), z)
            mid = P(cx + 0.85 * r * math.cos(q), cy + 0.85 * r * math.sin(q), z + 0.7 * h)
            self.out.append(f'<path d="M{rim[0]:.1f} {rim[1]:.1f}Q{mid[0]:.1f} {mid[1]:.1f} {sx:.1f} {sy - ry:.1f}" fill="none" stroke="{LINE}" stroke-width="0.35" clip-path="url(#{cid})"/>')
        self.out.append(f'<path d="{d}" fill="none" stroke="{LINE}" stroke-width="0.5"/>')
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
        body = "\n    ".join(self.out)
        (OUT / f"{name}-vignette.svg").write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{label}">
  <!-- {credit} Generated by build-vignettes.py; edit that, not this file. -->
  <g transform="translate({dx:.1f} {dy:.1f})">
    {body}
  </g>
</svg>
''')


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
    v.box(0, 0, 0, 46, 30, 7, "stone")                                   # the platform
    for k in range(1, 5):                                                # ashlar courses on the south wall
        v.line([(0, 30, k * 1.4), (46, 30, k * 1.4)], sw=0.25)
        v.line([(46, 0, k * 1.4), (46, 30, k * 1.4)], sw=0.25)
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
    v.dome(6, -6, 15, 6.6, 5.6, "lead")
    v.box(-8, -1, 0, 7, 8, 20, "stone")                                  # bell-tower stub
    for t in (8, 14):
        v.on_face((-8, 7), (-1, 7), t, arch(2.5, 2, 3.4, 0.2), DARK)
    v.box(-8.4, -1.4, 20, 7.8, 8.8, 0.8, "stone")
    v.box(0, 0, 0, 22, 10, 15, "stone")                                  # the south facade block
    for k in range(1, 6):
        v.line([(0, 10, k * 2.5), (22, 10, k * 2.5)], sw=0.25)
    for s in (5, 12.4):                                                  # twin portals and the windows above them
        v.on_face((0, 10), (22, 10), 0, arch(s - 0.8, 5.4, 7.6, 0.18), MAT["stone"][2], 0.4)
        v.on_face((0, 10), (22, 10), 0, arch(s, 3.8, 6.4, 0.18), DARK)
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
        for k in range(1, 4):
            v.on_face(a, b, 1.6, rect2(3 + 0.7 * k, 0, 0.05, 4.4), MAT["stone"][2], 0.25)
        for k in range(6):                                               # ablaq courses
            fill = MAT["red"][1 if a == south[0] else 2] if k % 2 else MAT["stone"][1 if a == south[0] else 2]
            v.on_face(a, b, 7 + 0.6 * k, rect2(0, 0, 8.8, 0.6), fill, 0.2)
    v.prism(5, 5, 10.6, 3.6, 8, 1.2, "stone", rot=math.pi / 8)           # zone of transition
    v.prism(5, 5, 11.8, 3.1, 8, 2.8, "stone", rot=math.pi / 8, top=False)  # drum
    v.finial(v.dome(5, 5, 14.6, 3.1, 4.2, "stone", ribs=9), 2.4)
    v.svg("mamluk", "Mamluk vignette: the Sabil of Qaitbay",
          "Mamluk vignette: the Sabil of Qaitbay, square cistern house in ablaq courses, octagonal drum and carved stone dome. "
          "After inspiration/mamluk/vignette-1.jpg and vignette-2.jpg (Sabil of Qaitbay).")


def ottoman():
    v = Scene()
    front = 8

    def wall(x, w, h):
        v.box(x, 4, 0, w, 4, h, "stone")
        for k in range(1, int(h / 1.6) + 1):
            v.line([(x, front, k * 1.6), (x + w, front, k * 1.6)], sw=0.25)
        for k in range(int(w / 2)):                                      # back row of merlons, then front
            v.merlon(x + 2 * k + 0.5, 4, h)
        for k in range(int(w / 2)):
            v.merlon(x + 2 * k + 0.5, front - 1, h)

    wall(0, 16, 10)
    v.box(16, 0, 0, 16, 8, 13, "stone")                                  # gate block with its towers
    for k in range(1, 8):
        v.line([(16, front, k * 1.6), (32, front, k * 1.6)], sw=0.25)
    v.on_face((16, front), (32, front), 0, arch(5, 6, 9, 0.25), MAT["stone"][2], 0.4)   # relieving arch
    v.on_face((16, front), (32, front), 0, arch(6, 4, 7.2, 0.25), DARK)
    for k in range(8):
        v.merlon(16.5 + 2 * k, 0, 13)
    for k in range(3):                                                   # east edge, then the front row over it
        v.merlon(31, 2 * k + 0.5, 13)
    for k in range(8):
        v.merlon(16.5 + 2 * k, front - 1, 13)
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
    for build in (herodian, byzantine, early_islamic, crusader, mamluk, ottoman):
        build()

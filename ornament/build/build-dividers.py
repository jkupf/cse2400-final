"""Generate the six section dividers: each era's arch or gate, seen straight on.

Run: python3 ornament/build/build-dividers.py

The arches are built stone by stone, so the voussoir joints point at the arch's centre the way
a mason cuts them. One stone filter dresses every divider; a stone's brightness is its height,
so dark joints sink, pale faces stand proud, and the lighting reads that as relief.
"""
import math
from pathlib import Path

W, H = 480, 120
G = 116                          # ground line
OUT = Path(__file__).parent.parent / "divider"


def f(v):
    return ("%.2f" % v).rstrip("0").rstrip(".")


def poly(pts):
    return "M" + "L".join(f"{f(x)} {f(y)}" for x, y in pts) + "Z"


def rect(x, y, w, h, fill, stroke="none", sw=0.6):
    return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def path(d, fill, stroke="none", sw=0.6, extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{extra}/>'


class Arch:
    """A round (point=0) or two-centred pointed arch springing at y, centre-line cx, clear span `span`.
    `point` is how far each centre sits past the middle, as a fraction of the half-span."""

    def __init__(self, cx, y, span, depth, point=0.0):
        self.cx, self.y, self.r, self.d = cx, y, span / 2, depth
        self.e = point * self.r
        R = self.r + self.e
        self.apex = math.acos(-self.e / R) if self.e else math.pi / 2

    def at(self, t, off):
        """Point at t in [0, 1] (left springer to right springer), `off` out from the intrados."""
        R, e = self.r + self.e, self.e
        side = -1 if t <= 0.5 else 1
        u = t / 0.5 if t <= 0.5 else (1 - t) / 0.5           # 0 at springer, 1 at crown
        phi = math.pi - (math.pi - self.apex) * u
        if self.e and u == 1 and off:                          # the two outer arcs meet on the centre-line
            return self.cx, self.y - math.sqrt((R + off) ** 2 - e * e)
        x = e + (R + off) * math.cos(phi)                      # left half, relative to cx
        return self.cx + (x if side == -1 else -x), self.y - (R + off) * math.sin(phi)

    def curve(self, t0, t1, off, steps=8):
        return [self.at(t0 + (t1 - t0) * i / steps, off) for i in range(steps + 1)]

    def opening(self, bottom):
        """The clear opening down to `bottom`, as a closed path."""
        return poly([(self.cx - self.r, bottom)] + self.curve(0, 1, 0, 32) + [(self.cx + self.r, bottom)])

    def extrados(self, bottom):
        return poly([(self.cx - self.r - self.d, bottom)] + self.curve(0, 1, self.d, 32) + [(self.cx + self.r + self.d, bottom)])

    def voussoirs(self, n, fills, stroke, inner=0.0, sw=0.6):
        out = []
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n
            pts = self.curve(t0, t1, inner, 4) + self.curve(t1, t0, self.d, 4)
            out.append(path(poly(pts), fills[i % len(fills)], stroke, sw))
        return out

    def band(self, off0, off1, fill, stroke="none", sw=0.6):
        return path(poly(self.curve(0, 1, off0, 32) + self.curve(1, 0, off1, 32)), fill, stroke, sw)


def courses(x0, x1, y0, y1, h, lengths, fill, joint, sw=0.6, margin=0):
    """Ashlar: rows of height h with staggered joints; `margin` > 0 draws a drafted margin round a boss."""
    out, row, y = [], 0, y0
    while y < y1 - 0.01:
        hh = min(h, y1 - y)
        x, k = x0 - (lengths[row % len(lengths)] / 2 if row % 2 else 0), row
        while x < x1:
            L = lengths[k % len(lengths)]
            a, b = max(x, x0), min(x + L, x1)
            if b - a > 0.5:
                out.append(rect(a, y, b - a, hh, fill, joint, sw))
                if margin and b - a > 3 * margin:
                    out.append(rect(a + margin, y + margin, b - a - 2 * margin, hh - 2 * margin, "none", joint, sw * 0.6))
            x += L
            k += 1
        y += h
        row += 1
    return out


STONE = """    <filter id="stone" filterUnits="userSpaceOnUse" x="-4" y="-4" width="{w}" height="{h}" color-interpolation-filters="sRGB">
      <!-- slightly irregular cut edges -->
      <feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves="2" seed="{seed}"/>
      <feDisplacementMap in="SourceGraphic" scale="{rough}" xChannelSelector="R" yChannelSelector="G" result="cut"/>
      <!-- brightness is height: joints sink, faces stand proud; fine noise only, so the light shows grain, not contour lines -->
      <feColorMatrix in="cut" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.3 0.59 0.11 0 0"/>
      <feGaussianBlur stdDeviation="0.7" result="lum"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="{seed}"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.1 0 0 0 0"/>
      <feComposite in="lum" operator="arithmetic" k2="1" k3="1" result="height"/>
      <feDiffuseLighting in="height" surfaceScale="{relief}" diffuseConstant="1" lighting-color="#fff" result="light">
        <feDistantLight azimuth="225" elevation="50"/>
      </feDiffuseLighting>
      <!-- weathering stains and grain -->
      <feTurbulence type="fractalNoise" baseFrequency="0.02 0.06" numOctaves="3" seed="{seed2}"/>
      <feColorMatrix type="matrix" values="{grey}" result="stain"/>
      <feComposite in="cut" in2="stain" operator="arithmetic" k2="1" k3="{stain}" k4="{stain_off}" result="stained"/>
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="{seed3}"/>
      <feColorMatrix type="matrix" values="{grey}" result="grain"/>
      <feComposite in="stained" in2="grain" operator="arithmetic" k2="1" k3="0.24" k4="-0.12" result="grained"/>
      <feComposite in="grained" in2="light" operator="arithmetic" k1="1.25" result="lit"/>
      <feComposite in="lit" in2="cut" operator="in"/>
    </filter>"""
GREY = "0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1"

# Tessera fields for the two mosaic eras: staggered rows of ~2.6px cubes in grey mortar.
TESSERAE = """    <pattern id="{id}" patternUnits="userSpaceOnUse" width="6" height="6">
      <rect width="6" height="6" fill="#8d8473"/>
      <path d="M0.2 0.2h2.6v2.6h-2.6zM3.2 0.3h2.5v2.5h-2.5zM1.7 3.2h2.6v2.6h-2.6zM4.7 3.2h2.6v2.6h-2.6zM-1.3 3.2h2.6v2.6h-2.6z" fill="{a}"/>
      <path d="M3.2 0.3h2.5v2.5h-2.5zM1.7 3.2h2.6v2.6h-2.6z" fill="{b}"/>
    </pattern>"""


def write(name, credit, label, clip, body, defs="", relief=2.4, rough=1.2, stain=0.36, seed=3):
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{label}">
  <!-- {credit} Generated by build-dividers.py; edit that, not this file. -->
  <defs>
{STONE.format(w=W + 8, h=H + 8, seed=seed, seed2=seed + 5, seed3=seed + 9, rough=rough, relief=relief, stain=stain, stain_off=-stain / 2, grey=GREY)}
    <clipPath id="outline">{"".join(f'<path clip-rule="evenodd" d="{d}"/>' for d in clip)}</clipPath>
{defs}  </defs>
  <g filter="url(#stone)">
    <g clip-path="url(#outline)">
      {chr(10).join("      " + s for s in body).lstrip()}
    </g>
  </g>
</svg>
'''
    (OUT / f"{name}-divider.svg").write_text(svg)


def herodian():
    # Wilson's Arch: a round arch of long radial voussoirs in a wall of drafted-margin ashlar.
    stone, joint = "#e4d3ac", "#8c7b5a"
    a = Arch(240, 70, 92, 15)
    wall = f"M150 14H330V{G}H150Z"
    # the plinth stops at the arch's jambs, so the opening stays clear
    plinth = f"M18 92H{f(a.cx - a.r)}V{G}H18ZM{f(a.cx + a.r)} 92H462V{G}H{f(a.cx + a.r)}Z"
    clip = [wall + a.opening(G), plinth]
    body = courses(150, 330, 14, G, 17, (46, 34, 58, 40), stone, joint, margin=2.2)
    body += courses(18, 462, 92, G, 12, (62, 48, 70, 54), stone, joint, margin=1.8)
    body.append(path(a.extrados(G), stone, joint))
    body += a.voussoirs(15, ("#e8d8b2", "#dfcda4", "#e4d3ac"), joint)
    body += [path(poly(a.curve(0, 1, 2.2, 32)), "none", joint, 0.4)]
    write("herodian", "Herodian divider: Wilson's Arch, a round arch of radial voussoirs set in drafted-margin ashlar. "
          "After inspiration/herodian/divider-2.jpg (Charles Wilson, Ordnance Survey of Jerusalem, 1871, public domain).",
          "Herodian divider: Wilson's Arch", clip, body, relief=2.6)


def byzantine():
    # Basilica arcade: round arches on marble columns with impost blocks, a gold mosaic band above.
    marble, joint, gold, lapis = "#ebe4d6", "#a39882", "#c9a24a", "#2c4a8a"
    bay, n, y, x0 = 52, 5, 74, 240 - 52 * 5 / 2
    arches = [Arch(x0 + bay * (i + 0.5), y, bay - 12, 7) for i in range(n)]
    clip = [f"M{f(x0 - 6)} 18H{f(x0 + bay * n + 6)}V{G}H{f(x0 - 6)}Z" + "".join(a.opening(G) for a in arches), "M6 40H474V46H6Z"]
    body = [rect(x0 - 6, 18, bay * n + 12, G - 18, "#e2d6bc", joint)]
    body.append(rect(x0 - 6, 18, bay * n + 12, 24, "url(#gold)"))
    body.append(rect(6, 40, 468, 6, "url(#lapis)"))
    body += [rect(x0 - 6, 18, bay * n + 12, 1.6, lapis), rect(x0 - 6, 46, bay * n + 12, 1.2, lapis)]
    for a in arches:
        body.append(a.band(0, 7, "url(#gold)", joint, 0.4))
    for i in range(n + 1):
        cx = x0 + bay * i
        body.append(rect(cx - 5, y - 7, 10, 5, marble, joint))                   # impost block (dosseret)
        body.append(path(f"M{f(cx - 5)} {y - 2}H{f(cx + 5)}L{f(cx + 3)} {y + 3}H{f(cx - 3)}Z", marble, joint))  # capital
        body.append(rect(cx - 3, y + 3, 6, G - y - 7, marble, joint))           # shaft
        body.append(rect(cx - 4.5, G - 4, 9, 4, marble, joint))                 # base
    defs = TESSERAE.format(id="gold", a=gold, b="#d9b65e") + "\n" + TESSERAE.format(id="lapis", a=lapis, b="#3a5ca0") + "\n"
    write("byzantine", "Byzantine divider: basilica arcade, round arches on columns with impost blocks, under a gold tessera band. "
          "After inspiration/byzantine/divider-1.jpg (Sant'Apollinare Nuovo, Ravenna; Cornell University Library, no restrictions).",
          "Byzantine divider: basilica arcade", clip, body, defs, relief=1.6, rough=0.8, stain=0.22, seed=5)


def early_islamic():
    # One bay of the Dome of the Rock's octagonal arcade: pier, three arches on two columns, pier,
    # wooden tie-beams at the springing, and a gold and green mosaic frieze above.
    marble, joint, gold, green, beam = "#efe7d6", "#a39882", "#c9a24a", "#2f6b4f", "#5a3b22"
    y, pier = 70, 16
    xs = [168, 216, 264, 312]                    # inner faces of piers and column centres
    arches = [Arch((xs[i] + xs[i + 1]) / 2, y, 40, 6) for i in range(3)]
    clip = [f"M{xs[0] - pier} 14H{xs[-1] + pier}V{G}H{xs[0] - pier}Z" + "".join(a.opening(G) for a in arches), "M6 36H474V42H6Z"]
    body = [rect(xs[0] - pier, 14, xs[-1] - xs[0] + 2 * pier, G - 14, "#e6dcc4", joint)]
    body.append(rect(xs[0] - pier, 14, xs[-1] - xs[0] + 2 * pier, 30, "url(#gold)"))
    body.append(rect(6, 36, 468, 6, "url(#green)"))
    # vine scroll on the gold: a running wave with a leaf in each loop
    vine = "M" + " ".join(f"{f(x)} {f(28 + 6 * math.sin((x - 152) / 48 * 2 * math.pi))}" for x in range(152, 329, 2))
    body.append(path(vine, "none", green, 1.6))
    for k in range(4):
        cx = 164 + 48 * k
        body.append(path(f"M{cx} 25q4 -6 8 0q-4 6 -8 0Z", green, "none"))
        body.append(path(f"M{cx + 24} 31q4 -6 8 0q-4 6 -8 0Z", green, "none"))
    for a in arches:
        body += a.voussoirs(9, (marble, "#b84a3a"), joint)                    # red and white marble arch facing
    for x in (xs[0] - pier, xs[-1]):
        body += courses(x, x + pier, 44, G, 9, (16,), marble, joint)
    for cx in xs[1:-1]:
        body.append(path(f"M{cx - 6} {y - 4}H{cx + 6}L{cx + 3.5} {y + 3}H{cx - 3.5}Z", gold, joint))   # gilded capital
        body.append(rect(cx - 3, y + 3, 6, G - y - 7, "#7d8c86", joint))                             # veined marble shaft
        body.append(rect(cx - 4.5, G - 4, 9, 4, marble, joint))
    body.append(rect(xs[0], y - 2, xs[-1] - xs[0], 3, beam, "#3a2614"))                              # tie-beam
    defs = TESSERAE.format(id="gold", a=gold, b="#e0bf63") + "\n" + TESSERAE.format(id="green", a=green, b="#3f8263") + "\n"
    write("early-islamic", "Early Islamic divider: a bay of the Dome of the Rock's octagonal arcade, piers and columns with tie-beams "
          "under a gold vine-scroll frieze. After inspiration/early-islamic/divider-1.jpg (Dehio and von Bezold, section, public domain).",
          "Early Islamic divider: Dome of the Rock arcade", clip, body, defs, relief=1.6, rough=0.8, stain=0.22, seed=8)


def crusader():
    # Holy Sepulchre south facade: twin pointed portals with stepped archivolts, a cornice running out to the edges.
    stone, joint, red = "#dccaa2", "#8f7c58", "#9a2e24"
    y = 72
    portals = [Arch(cx, y, 44, 16, point=0.18) for cx in (204, 276)]
    clip = [f"M150 10H330V{G}H150Z" + "".join(a.opening(G) for a in portals), "M4 28H476V36H4Z"]
    body = courses(150, 330, 10, G, 13, (38, 30, 46), stone, joint)
    body += [rect(4, 28, 472, 8, stone, joint), path("M4 32H476", "none", joint, 0.5)]
    for a in portals:
        body.append(path(a.extrados(G), stone, joint))
        body.append(a.band(0, 5, "#d2bf94", joint))
        body.append(a.band(5, 10, stone, joint))
        # the outer order carries a chevron, as on the facade's archivolt
        zz = [a.at(i / 24, 11 if i % 2 else 15) for i in range(25)]
        body.append(path("M" + "L".join(f"{f(x)} {f(yy)}" for x, yy in zz), "none", joint, 1.1))
        for side in (-1, 1):                                              # jamb columns
            x = a.cx + side * (a.r + 3)
            body.append(rect(x - 2.5, y, 5, G - y, "#e3d3ad", joint))
            body.append(rect(x - 3.5, y - 3, 7, 3, "#d2bf94", joint))
    write("crusader", "Crusader divider: the Holy Sepulchre's twin pointed portals with a chevron archivolt and a cornice. "
          "After inspiration/crusader/divider-1.jpg (Holy Sepulchre south facade, xiquinhosilva, CC BY 2.0).",
          "Crusader divider: Holy Sepulchre twin portals", clip, body, relief=2.4, seed=4)


def mamluk():
    # Portal of a Haram gate: a tall pointed recess in red and cream ablaq voussoirs, a muqarnas hood,
    # and a black and white joggled lintel over the door; ablaq courses run out to either side.
    cream, black, red, joint = "#e3d8bf", "#2d2c2a", "#9a3b2c", "#8a7c62"
    a = Arch(240, 58, 76, 9, point=0.22)
    door = Arch(240, 84, 36, 6)
    clip = [f"M178 2H302V{G}H178ZM222 92H258V{G}H222Z", "M8 50H472V70H8Z"]
    body = [rect(8, 50 + 5 * i, 464, 5, (black if i % 2 else cream), joint) for i in range(4)]
    body += courses(178, 302, 2, G, 11, (30, 22, 36), cream, joint)
    body.append(path(a.extrados(G), cream, joint))
    body.append(path(a.opening(G), "#d8ccb1", joint))                         # the recess back wall
    # muqarnas hood: tiers of small niches stepping down into the recess
    for tier, (yy, n) in enumerate(((28, 3), (40, 5), (52, 7))):
        w = 2 * (a.r - 2) / n if tier == 2 else 2 * (a.r - 10 + 4 * tier) / n
        left = 240 - n * w / 2
        for k in range(n):
            x = left + k * w
            body.append(path(f"M{f(x)} {yy + 8}V{yy + 3}Q{f(x + w / 2)} {yy - 4} {f(x + w)} {yy + 3}V{yy + 8}Z", "#e7dcc3", joint, 0.5))
    body += a.voussoirs(15, (cream, red), joint)
    # joggled lintel: interlocking black and white stones over the door
    body.append(rect(222, 84, 36, 8, cream, joint))
    for k in range(6):
        x = 222 + 6 * k
        body.append(path(f"M{x} 84H{x + 6}V87H{x + 4.5}V89H{x + 6}V92H{x}V89H{x + 1.5}V87H{x}Z", black if k % 2 else cream, joint, 0.4))
    body += door.voussoirs(7, (black, cream), joint)
    write("mamluk", "Mamluk divider: a Haram gate portal, pointed ablaq arch over a muqarnas hood and a joggled lintel. "
          "After inspiration/mamluk/divider-1.jpg (Gates of the Old City of Jerusalem, ImadM, CC BY-SA 4.0).",
          "Mamluk divider: ablaq portal", clip, body, relief=1.4, rough=1.1, seed=2)


def ottoman():
    # Damascus Gate: Suleiman's wall with its pointed-top merlons running edge to edge,
    # the gate's pointed arch under a relieving arch, and carved roundels.
    stone, joint = "#d9c9a6", "#8a7a5a"
    wall_top = 52
    gate = Arch(240, 88, 30, 6, point=0.25)
    relieve = Arch(240, 86, 46, 6, point=0.25)
    merlons = ""
    for k in range(-1, 41):                                    # 12px merlon, 12px gap
        x = 6 + 24 * k
        top = wall_top - 12 if 192 <= x <= 276 else wall_top
        merlons += f"M{x} {top}V{top - 9}H{x + 3}V{top - 12}H{x + 4.5}L{x + 6} {top - 17}L{x + 7.5} {top - 12}H{x + 9}V{top - 9}H{x + 12}V{top}Z"
    clip = [f"M0 {wall_top}H186V{wall_top - 12}H294V{wall_top}H480V{G}H0Z" + gate.opening(G), merlons]
    body = courses(0, 480, wall_top, G, 8, (34, 22, 40, 28), stone, joint)
    body += courses(186, 294, wall_top - 12, G, 8, (26, 18, 30), stone, joint)
    body.append(path(merlons, stone, joint))
    body.append(path(relieve.extrados(88), stone, joint))
    body += relieve.voussoirs(11, (stone, "#cfbe98"), joint)
    body.append(path(gate.extrados(G), stone, joint))
    body += gate.voussoirs(9, ("#e2d3b1", stone), joint)
    for cx in (120, 360, 206, 274):
        cy = 68 if cx in (206, 274) else 74
        body.append(f'<circle cx="{cx}" cy="{cy}" r="4.5" fill="#e2d3b1" stroke="{joint}" stroke-width="0.6"/>')
        body.append(f'<circle cx="{cx}" cy="{cy}" r="1.6" fill="none" stroke="{joint}" stroke-width="0.5"/>')
    for x in (150, 330):                                       # arrow slits
        body.append(rect(x - 1, 62, 2, 12, "#3b342a"))
    write("ottoman", "Ottoman divider: the Damascus Gate in Suleiman's wall, pointed gate and relieving arch under pointed-top merlons. "
          "After inspiration/ottoman/divider-2.jpg (Damascus Gate, Hans Pinn, public domain).",
          "Ottoman divider: Damascus Gate", clip, body, relief=2.2, seed=6)


if __name__ == "__main__":
    # self-check: a pointed arch's two halves meet on the centre-line, and a round arch's crown sits r above the springing
    p = Arch(100, 50, 40, 5, point=0.2)
    assert abs(p.at(0.5, 0)[0] - 100) < 1e-6 and abs(p.at(0.5, 5)[0] - 100) < 1e-6
    assert abs(Arch(100, 50, 40, 5).at(0.5, 0)[1] - 30) < 1e-6
    for build in (herodian, byzantine, early_islamic, crusader, mamluk, ottoman):
        build()

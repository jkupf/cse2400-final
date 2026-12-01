"""Build herodian-scroll.woff2: Latin capitals written in the reed-pen hand of the Dead Sea Scrolls.

Traced against inspiration/herodian/type-2.jpg (Great Isaiah Scroll 1QIsa^a, Ardon Bar Hama, public domain).
Only the hand is borrowed; the letters are Latin, so headings stay in English.

Run with a Python that has fontTools, brotli and skia-pathops. They are build-time tools only, not site dependencies:
    python3 -m venv /tmp/fontvenv && /tmp/fontvenv/bin/pip install fonttools brotli skia-pathops
    /tmp/fontvenv/bin/python ornament/build/build-herodian-font.py

How the hand is made: each stroke is a rough skeleton that is smoothed into a curve (Chaikin corner cutting), then
a square-cut reed held nearly upright is swept along it. Moving sideways the reed lays a full-width band (the heavy
roofs); moving down it lays only its thin edge (the legs). The scribe presses hardest as a stroke begins and eases
off as it runs out, so roofs are heavy at the left and taper right, and stems thin toward the foot. Each little
piece of the sweep is a convex shape; they are merged into one clean outline per glyph, because renderers
do not all fill heavily overlapping contours as one.
"""
import math
import random
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
import pathops

OUT = Path(__file__).parent.parent / "type" / "herodian-scroll.woff2"
UPM = 1000
T, B, M = 640, 52, 360     # stroke centres: roof (its top edge sits on the 700 hang line), foot line, middle
NIB_LONG, NIB_THIN, NIB_TILT = 172, 24, math.radians(-18)   # nib edge nearly upright, tilted like the scribe's
SB = 60                    # side bearing


def roof(x0, x1, y=T):
    """A roof: the pen lands below the line, curves up into the stroke and runs right, easing off at the end."""
    return [(x0, y - 80), (x0 + 4, y - 14), (x0 + 40, y + 4), ((x0 + x1) / 2, y + 2), (x1, y - 8)]


def stem(x, y0=T, y1=B, flick=True):
    """A downstroke, bowing slightly, ending in the leftward flick the scribe gives a foot."""
    pts = [(x, y0), (x + 8, (y0 + y1) / 2), (x - 2, y1 + 30)]
    return pts + [(x - 44, y1 - 14)] if flick else pts + [(x - 4, y1)]


def oval(x0, x1, y0, y1):
    """A closed bowl, round but flattened at the top as the scroll's are."""
    w, cx = x1 - x0, (x0 + x1) / 2
    return [(x0 + w * 0.3, y0), (x0 + w * 0.7, y0), (x1, y0 - (y0 - y1) * 0.3), (x1, y1 + (y0 - y1) * 0.35),
            (cx, y1), (x0, y1 + (y0 - y1) * 0.35), (x0, y0 - (y0 - y1) * 0.3), (x0 + w * 0.3, y0)]


def glyphs(w, alt=0):
    """Skeletons for every glyph at width w; alt picks the scribe's second or third way of making a letter."""
    h = w / 2
    return {
        "A": [roof(h - 90, h + 90), [(h - 40, T), (h * 0.55, M), (4, B)], [(h + 50, T), (w * 0.82, M), (w, B)], [(w * 0.24, M - 70), (w * 0.76, M - 70)]]
        if alt != 1 else [roof(h - 60, w - 10), stem(w - 20), [(h - 10, T), (h * 0.5, M), (0, B)], [(w * 0.25, M - 60), (w - 20, M - 60)]],
        "B": [stem(0, flick=False), [*roof(-10, w * 0.6)[:4], (w * 0.6, T), (w * 0.88, T - 110), (w * 0.6, M), (0, M)],
              [(0, M), (w * 0.7, M), (w, M - 130), (w * 0.7, B), (0, B)]],
        "C": [[(w, T - 70), (w * 0.75, T), (w * 0.22, T), (0, M + 40), (w * 0.15, B), (w, B)]],
        "D": [stem(0, flick=False), [*roof(-10, w * 0.55)[:4], (w * 0.55, T), (w, T - 170), (w, B + 150), (w * 0.6, B), (0, B)]],
        "E": [stem(0, flick=False), roof(-10, w), [(0, M), (w * (0.7 if alt != 1 else 0.55), M + 6)], [(0, B), (w + 10 * (alt == 2), B - 6)]],
        "F": [stem(0), roof(-10, w), [(0, M), (w * 0.7, M + 8)]],
        "G": [[(w, T - 70), (w * 0.75, T), (w * 0.22, T), (0, M + 40), (w * 0.15, B), (w * 0.85, B), (w, M - 40), (h, M - 30)]],
        "H": [stem(0), stem(w), roof(-20, 60), roof(w - 60, w + 20), [(0, M), (w, M + 10)]],
        "I": [roof(-30, 70), stem(20)],
        "J": [roof(0, w), [(w - 40, T), (w - 30, M), (w - 90, B), (h * 0.6, B - 10), (0, B + 70)]],
        "K": [stem(0), roof(-20, 60), [(w, T), (w * 0.4, M + 30), (0, M)], [(w * 0.25, M + 20), (w * 0.7, M - 90), (w, B)]],
        "L": [roof(-30, 60), stem(0, flick=False), [(-10, B), (w, B - 8)]],
        "M": [stem(0), stem(w), roof(-20, 60), roof(w - 60, w + 20), [(0, T), (h, M - 50), (w, T)]],
        "N": [stem(0), roof(-20, 60), [(0, T), (w, B)], [(w, T), (w + 6, M), (w, B)]]
        if alt != 1 else [stem(0, flick=False), [*roof(-10, w * 0.6)[:4], (w * 0.6, T), (w, T - 110), (w, B + 40), (w - 40, B - 20)]],
        "O": [oval(0, w, T, B)],
        "P": [stem(0), [*roof(-10, w * 0.6)[:4], (w * 0.65, T), (w, T - 130), (w * 0.7, M), (0, M)]],
        "Q": [oval(0, w, T, B), [(h, M - 40), (w * 0.75, B - 10), (w + 60, B - 60)]],
        "R": [stem(0), [*roof(-10, w * 0.6)[:4], (w * 0.65, T), (w, T - 130), (w * 0.7, M), (0, M)],
              [(w * 0.4, M), (w * 0.8, M - 120), (w, B)] if alt != 1 else [(w * 0.55, M), (w * 0.85, M - 60), (w * 0.9, B + 20), (w * 0.7, B - 20)]],
        "S": [[(w, T - 60), (w * 0.7, T), (w * 0.2, T), (0, T - 120), (w * 0.2, M + 10), (w * 0.8, M - 10), (w, B + 110), (w * 0.75, B), (-10, B + 20)]]
        if alt != 1 else [[(w, T - 10), (w * 0.15, T), (0, M + 70), (w * 0.85, M), (w, B + 70), (w * 0.2, B), (-20, B + 20)]],
        "T": [roof(-10, w), stem(h)],
        "U": [roof(-20, 60), roof(w - 60, w + 20), [(0, T), (0, M), (w * 0.15, B), (w * 0.85, B), (w, M), (w, T)]],
        "V": [roof(-20, 60), [(0, T), (h, B), (w, T)]],
        "W": [roof(-20, 60), [(0, T), (w * 0.22, B), (h, M + 40), (w * 0.78, B), (w, T)]],
        "X": [roof(-20, 60), [(0, T), (w, B)], [(w, T), (0, B)]],
        "Y": [roof(-20, 60), [(0, T), (h, M)], [(w, T), (h, M), (h, B + 40), (h - 40, B - 10)]],
        "Z": [roof(-10, w), [(w, T), (0, B)], [(0, B), (w + 10, B - 6)]],
        "zero": [oval(0, w, T, B)],
        "one": [roof(-30, 70), stem(20)],
        "two": [[(0, T - 70), (w * 0.3, T), (w * 0.8, T), (w, T - 120), (w * 0.7, M), (0, B), (w, B)]],
        "three": [[(0, T - 40), (w * 0.4, T), (w * 0.85, T), (w, T - 110), (w * 0.6, M + 10), (w * 0.3, M)],
                  [(w * 0.6, M + 10), (w, M - 100), (w, B + 80), (w * 0.7, B), (0, B + 30)]],
        "four": [[(w * 0.7, T), (0, M - 80), (w, M - 80)], stem(w * 0.7)],
        "five": [roof(-10, w), [(0, T), (0, M + 10), (w * 0.7, M + 20), (w, M - 110), (w * 0.75, B), (0, B + 20)]],
        "six": [[(w, T), (w * 0.3, T), (0, M), (w * 0.2, B), (w * 0.8, B), (w, B + 120), (w * 0.7, M), (0, M - 20)]],
        "seven": [roof(-10, w), [(w, T), (w * 0.6, M), (w * 0.35, B)]],
        "eight": [oval(w * 0.08, w * 0.92, T, M), oval(0, w, M, B)],
        "nine": [[(w, M + 20), (w * 0.2, M), (0, T - 110), (w * 0.3, T), (w * 0.8, T), (w, T - 120), (w, B + 120), (w * 0.7, B), (0, B)]],
        "periodcentered": [[(h - 14, M + 30), (h + 14, M + 20)]],
        "period": [[(h - 14, B + 20), (h + 14, B + 10)]],
        "comma": [[(h - 14, B + 20), (h + 14, B + 10), (h - 10, B - 120)]],
        "colon": [[(h - 14, M + 130), (h + 14, M + 120)], [(h - 14, B + 20), (h + 14, B + 10)]],
        "hyphen": [[(0, M), (w, M - 10)]],
        "quotesingle": [[(h, T + 10), (h - 12, T - 150)]],
        "space": [],
    }


# widths vary as a scribe's do: narrow strokes for I, J, L; wide for M, W
WIDTHS = {c: 440 for c in "ABCDEFGHKNOPQRSTUVXYZ"}
WIDTHS.update(I=60, J=320, L=340, M=600, W=640, C=400, E=380, F=380, S=400, T=440, D=460, O=470, Q=470, G=440,
              zero=420, one=60, two=400, three=400, four=440, five=400, six=410, seven=400, eight=420, nine=410,
              periodcentered=40, period=40, comma=40, colon=40, hyphen=240, quotesingle=30, space=240)
ALT_LETTERS = "AENRS"
CHARS = {**{c: c for c in "ABCDEFGHIJKLMNOPQRSTUVWXYZ"}, "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four",
         "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "·": "periodcentered", ".": "period",
         ",": "comma", ":": "colon", "-": "hyphen", "'": "quotesingle", " ": "space"}


def chaikin(pts, n=3):
    """Cut corners until a skeleton becomes a smooth curve; open strokes keep their ends."""
    closed = pts[0] == pts[-1] and len(pts) > 2
    for _ in range(n):
        if len(pts) < 3:
            return pts
        src = pts[:-1] if closed else pts
        out = [] if closed else [src[0]]
        pairs = list(zip(src, src[1:] + src[:1])) if closed else list(zip(src, src[1:]))
        for (x0, y0), (x1, y1) in pairs:
            out += [(0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1), (0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1)]
        pts = out + [out[0]] if closed else out + [src[-1]]
    return pts


def nib(p):
    """The reed's footprint at pressure p: pressing harder spreads both its width and its thin edge."""
    a, b = NIB_LONG * p / 2, NIB_THIN * (0.6 + 0.4 * p) / 2
    c, s = math.cos(NIB_TILT), math.sin(NIB_TILT)
    return [(-b * c - a * s, -b * s + a * c), (b * c - a * s, b * s + a * c), (b * c + a * s, b * s - a * c), (-b * c + a * s, -b * s - a * c)]


def hull(pts):
    pts = sorted(set(pts))
    def half(seq):
        h = []
        for p in seq:
            while len(h) >= 2 and (h[-1][0] - h[-2][0]) * (p[1] - h[-2][1]) - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0]) <= 0:
                h.pop()
            h.append(p)
        return h[:-1]
    return half(pts) + half(pts[::-1])          # counter-clockwise


def outline(strokes, rnd):
    """Smooth each stroke, sweep the reed along it with fading pressure; clockwise contours in font units."""
    lean = math.tan(math.radians(rnd.uniform(-5, 6)))       # each letter leans its own way
    sink = rnd.uniform(-28, 34)                              # feet land unevenly; the top line holds
    stretch = rnd.uniform(0.92, 1.08)                        # and no two letters are quite the same width
    contours = []
    for stroke in strokes:
        jit = [(x * stretch + rnd.uniform(-7, 7), y + rnd.uniform(-6, 6) - sink * max(0, (T - 120 - y)) / (T - 120 - B)) for x, y in stroke]
        if stroke[0] == stroke[-1]:
            jit[-1] = jit[0]
        pts = chaikin(jit)
        closed = pts[0] == pts[-1] and len(pts) > 2
        lengths = [0.0]
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            lengths.append(lengths[-1] + math.hypot(x1 - x0, y1 - y0))
        total, press = lengths[-1] or 1, rnd.uniform(1.0, 1.18)
        if total < 80:                                       # a dot is a dab, not a full stroke of the reed
            press *= 0.62
        def pressure(i):
            t = lengths[i] / total
            return press * (0.95 + 0.08 * math.sin(t * 6.3) if closed else 1.12 - 0.5 * t)   # bear down, then ease off
        for i in range(max(1, len(pts) - 1)):
            p0, p1 = pts[i], pts[min(i + 1, len(pts) - 1)]
            sweep = [(p0[0] + dx, p0[1] + dy) for dx, dy in nib(pressure(i))] + [(p1[0] + dx, p1[1] + dy) for dx, dy in nib(pressure(min(i + 1, len(pts) - 1)))]
            poly = hull(sweep)[::-1]                         # TrueType outer contours run clockwise
            contours.append([(round(SB + x + lean * (y - 350)), round(y)) for x, y in poly])
    return contours


def build():
    order = [".notdef"] + list(CHARS.values()) + [f"{c}.alt{k}" for c in ALT_LETTERS for k in (1, 2)]
    fb = FontBuilder(UPM, isTTF=True)
    fb.setupGlyphOrder(order)
    cmap = {ord(ch): name for ch, name in CHARS.items()}
    cmap.update({ord(ch.lower()): name for ch, name in CHARS.items() if ch.isalpha()})   # lowercase falls back to the same capitals
    cmap[0x00A0] = "space"
    fb.setupCharacterMap(cmap)
    glyf, metrics = {}, {}
    for name in order:
        base, _, alt = name.partition(".alt")
        pen, xmin, adv = TTGlyphPen(None), 0, 500
        if name != ".notdef":
            w = WIDTHS[base]
            rnd = random.Random(name)
            contours = outline(glyphs(w, int(alt) if alt else 0)[base], rnd)
            # space by the ink actually laid down: every glyph starts one side bearing in
            if contours:
                dx = SB - min(x for c in contours for x, _ in c)
                contours = [[(x + dx, y) for x, y in c] for c in contours]
            xmin = min((x for c in contours for x, _ in c), default=0)
            xmax = max((x for c in contours for x, _ in c), default=w)
            merged = pathops.Path()
            mpen = merged.getPen()
            for c in contours:
                mpen.moveTo(c[0])
                for p in c[1:]:
                    mpen.lineTo(p)
                mpen.closePath()
            merged.simplify(fix_winding=True)            # union of the sweep, clockwise outers and counter-clockwise holes
            merged.draw(pen)
            adv = (xmax + SB) if contours else w
        glyf[name] = pen.glyph()
        metrics[name] = (adv, xmin)
    fb.setupGlyf(glyf)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=800, descent=-200)
    fb.setupNameTable({"familyName": "Herodian Scroll", "styleName": "Regular",
                       "copyright": "Drawn for Palimpsest after the Great Isaiah Scroll (public domain photograph by Ardon Bar Hama)"})
    fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=820, usWinDescent=220, sCapHeight=700, sxHeight=700)
    fb.setupPost()
    # The scribe never made a letter the same way twice: the letter before decides which form of A E N R S follows.
    letters = [n for n in order if n != ".notdef"]
    fea = "@first = [%s];\n@second = [%s];\n" % (" ".join(letters[0::2]), " ".join(letters[1::2]))
    fea += "@base = [%s];\n@one = [%s];\n@two = [%s];\n" % (
        " ".join(ALT_LETTERS), " ".join(f"{c}.alt1" for c in ALT_LETTERS), " ".join(f"{c}.alt2" for c in ALT_LETTERS))
    fea += "feature calt {\n  sub @first @base' by @one;\n  sub @second @base' by @two;\n} calt;\n"
    fb.addOpenTypeFeatures(fea)
    font = fb.font
    font.flavor = "woff2"
    font.save(OUT)
    return font


if __name__ == "__main__":
    # self-check: smoothing keeps an open stroke's ends and closes a closed one
    s = chaikin([(0, 0), (100, 0), (100, 100)])
    assert s[0] == (0, 0) and s[-1] == (100, 100) and len(s) > 3
    c = chaikin(oval(0, 100, 100, 0))
    assert c[0] == c[-1]
    f = build()
    # every character the headings use maps to a glyph with ink (space aside), and the alternates exist
    cm = f.getBestCmap()
    for ch in "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·.,:-'":
        assert f["glyf"][cm[ord(ch)]].numberOfContours > 0, ch
    assert all(f"{c}.alt2" in f.getGlyphSet() for c in ALT_LETTERS)
    print(OUT, OUT.stat().st_size, "bytes")

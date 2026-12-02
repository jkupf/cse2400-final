"""Build data/terrain.json, a 192 x 192 heightmap of the Old City and the valleys around it.

Run: python3 -I data/build/build-terrain.py   (tiles are cached in data/build/cache/terrarium/)

Elevation comes from the AWS Terrarium tiles (zoom 15, 256 x 256 RGB PNGs, metres = R*256 + G + B/256 - 32768).
The bbox is wider than the buildings' so it takes in the Kidron Valley, the Mount of Olives and Mount Zion.
The PNGs are decoded with the standard library only: chunks parsed, IDATs joined and inflated, and the
per-row filters (None, Sub, Up, Average, Paeth) undone. Heights are sampled bilinearly in Web Mercator
pixel space (pixel centres at +0.5) onto a regular lat/lon grid.

Output: {"bbox": [south, west, north, east], "w": 192, "h": 192, "heights": [...]}, row-major, metres to 0.1.
The grid includes the bbox edges: row 0 is exactly the north edge, row h-1 the south edge,
column 0 exactly the west edge, column w-1 the east edge, so cell spacing is span / (n - 1).
"""
import json
import math
import struct
import urllib.request
import zlib
from pathlib import Path

DATA = Path(__file__).parent.parent
CACHE = Path(__file__).parent / "cache" / "terrarium"
OUT = DATA / "terrain.json"
S, W, N, E = 31.765, 35.215, 31.790, 35.250
Z, SIZE = 15, 192
URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"


def world_px(lat, lon):
    """Global pixel coordinates at zoom Z (256-px tiles); y grows southward."""
    n = 256 * 2 ** Z
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    return (lon + 180) / 360 * n, y


def decode_png(data):
    """Return (width, height, bpp, pixel bytes) for an 8-bit RGB or RGBA non-interlaced PNG."""
    assert data[:8] == b"\x89PNG\r\n\x1a\n", "not a PNG"
    pos, idat = 8, b""
    while pos < len(data):
        length, ctype = struct.unpack(">I4s", data[pos:pos + 8])
        body = data[pos + 8:pos + 8 + length]
        if ctype == b"IHDR":
            w, h, depth, colour, _, _, interlace = struct.unpack(">IIBBBBB", body)
            assert depth == 8 and colour in (2, 6) and interlace == 0, (depth, colour, interlace)
        elif ctype == b"IDAT":
            idat += body
        elif ctype == b"IEND":
            break
        pos += 12 + length
    bpp = 3 if colour == 2 else 4
    raw, stride = zlib.decompress(idat), w * bpp
    assert len(raw) == h * (1 + stride), "bad image data length"
    out, prev = bytearray(), bytearray(stride)
    for r in range(h):
        f, line = raw[r * (1 + stride)], bytearray(raw[r * (1 + stride) + 1:(r + 1) * (1 + stride)])
        for i in range(stride):
            a = line[i - bpp] if i >= bpp else 0
            b = prev[i]
            c = prev[i - bpp] if i >= bpp else 0
            if f == 1:
                line[i] = (line[i] + a) & 255
            elif f == 2:
                line[i] = (line[i] + b) & 255
            elif f == 3:
                line[i] = (line[i] + (a + b) // 2) & 255
            elif f == 4:
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                line[i] = (line[i] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
            else:
                assert f == 0, f"unknown filter {f}"
        out += line
        prev = line
    return w, h, bpp, out


def tile(x, y):
    path = CACHE / f"{Z}-{x}-{y}.png"
    if not path.exists():
        req = urllib.request.Request(URL.format(z=Z, x=x, y=y), headers={"User-Agent": "palimpsest-build/1.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            path.write_bytes(r.read())
    w, h, bpp, px = decode_png(path.read_bytes())
    assert w == h == 256
    return [px[i] * 256 + px[i + 1] + px[i + 2] / 256 - 32768 for i in range(0, len(px), bpp)]


if __name__ == "__main__":
    CACHE.mkdir(parents=True, exist_ok=True)
    x0, y0 = (int(v // 256) for v in world_px(N, W))
    x1, y1 = (int(v // 256) for v in world_px(S, E))
    tiles = {(tx, ty): tile(tx, ty) for tx in range(x0, x1 + 1) for ty in range(y0, y1 + 1)}
    print(f"tiles x {x0}-{x1}, y {y0}-{y1}: {len(tiles)}")

    def elev(gx, gy):   # one pixel, clamped to the stitched area
        gx = min(max(gx, x0 * 256), x1 * 256 + 255)
        gy = min(max(gy, y0 * 256), y1 * 256 + 255)
        return tiles[gx // 256, gy // 256][(gy % 256) * 256 + gx % 256]

    def sample(lat, lon):
        fx, fy = (v - 0.5 for v in world_px(lat, lon))
        ix, iy = math.floor(fx), math.floor(fy)
        tx, ty = fx - ix, fy - iy
        top = elev(ix, iy) * (1 - tx) + elev(ix + 1, iy) * tx
        bottom = elev(ix, iy + 1) * (1 - tx) + elev(ix + 1, iy + 1) * tx
        return top * (1 - ty) + bottom * ty

    heights = [round(sample(N - r * (N - S) / (SIZE - 1), W + c * (E - W) / (SIZE - 1)), 1)
               for r in range(SIZE) for c in range(SIZE)]
    OUT.write_text(json.dumps({"bbox": [S, W, N, E], "w": SIZE, "h": SIZE, "heights": heights},
                              separators=(",", ":")))

    # self-checks
    def grid(lat, lon):   # nearest grid cell, to check the written grid rather than the tiles
        return heights[round((N - lat) / (N - S) * (SIZE - 1)) * SIZE + round((lon - W) / (E - W) * (SIZE - 1))]

    temple = grid(31.7781, 35.2354)
    kidron = min(grid(31.7745 + dy * 1e-4, 35.2395 + dx * 1e-4) for dy in range(-10, 11) for dx in range(-10, 11))
    olives = grid(31.7785, 35.2445)
    print(f"min {min(heights)} max {max(heights)} m; Temple Mount {temple}, Kidron floor {kidron}, "
          f"Mount of Olives {olives}; {OUT.stat().st_size / 1e3:.0f} kB")
    assert all(550 <= v <= 900 for v in heights)
    assert temple - kidron > 30 and olives > temple
    assert len(heights) == SIZE * SIZE

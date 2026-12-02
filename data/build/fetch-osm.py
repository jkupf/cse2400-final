"""Snapshot the Old City's OpenStreetMap features into data/oldcity.geojson.

Run: python3 -I data/build/fetch-osm.py   (delete data/build/cache/overpass.json to re-download)

One Overpass query (with `out geom;`, so coordinates come inline) fetches, inside the Old City bbox:
buildings, city walls, city gates, the Temple Mount / Haram al-Sharif outline and walkable streets.
Relations are included because some landmarks only exist as multipolygons: the Haram outline is
relation 5862584 (landuse=religious, name:en=Temple Mount) and the Tower of David is relation 136164.
Only their outer rings are kept, stitched end to end from the member ways; a relation becomes a
Polygon (one outer ring) or a MultiPolygon (several). Inner rings (courtyards) are dropped.

Overpass JSON is not GeoJSON, so it is converted: closed ways become Polygons (except streets, and
walls not tagged area=yes, which stay LineStrings), open ways become LineStrings, nodes become Points.
The raw response is cached in data/build/cache/ and only ever parsed as JSON.
"""
import json
import re
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path

DATA = Path(__file__).parent.parent
CACHE = Path(__file__).parent / "cache" / "overpass.json"
OUT = DATA / "oldcity.geojson"
BBOX = "31.7737,35.2255,31.7820,35.2370"   # south, west, north, east
STREETS = "footway|pedestrian|residential|service|steps|living_street|tertiary|unclassified|path"
QUERY = f"""[out:json][timeout:90];
(
  way["building"]({BBOX});
  relation["building"]["type"="multipolygon"]({BBOX});
  way["barrier"="city_wall"]({BBOX});
  way["historic"="city_gate"]({BBOX});
  node["historic"="city_gate"]({BBOX});
  relation["landuse"="religious"]["name:en"="Temple Mount"]({BBOX});
  way["highway"~"^({STREETS})$"]({BBOX});
);
out geom;"""
KEEP = ("name", "name:en", "height", "building:levels", "building", "historic", "barrier", "highway")


def fetch():
    if not CACHE.exists():
        req = urllib.request.Request(
            "https://overpass-api.de/api/interpreter",
            data=urllib.parse.urlencode({"data": QUERY}).encode(),
            headers={"User-Agent": "palimpsest-build/1.0"})   # Overpass answers 406 without one
        with urllib.request.urlopen(req, timeout=180) as r:
            CACHE.write_bytes(r.read())
    return json.loads(CACHE.read_text())


def kind(tags):
    if tags.get("landuse") == "religious" and tags.get("name:en") == "Temple Mount":
        return "haram"
    if tags.get("historic") == "city_gate":
        return "gate"
    if tags.get("barrier") == "city_wall":
        return "wall"
    if "building" in tags:
        return "building"
    if "highway" in tags:
        return "street"


def pts(geom):
    return [[round(p["lon"], 7), round(p["lat"], 7)] for p in geom]


def stitch(pieces):
    """Join open member ways into closed rings by matching end points; unclosable leftovers are dropped."""
    pieces, rings = [p[:] for p in pieces], []
    while pieces:
        ring = pieces.pop(0)
        while ring[0] != ring[-1]:
            for i, p in enumerate(pieces):
                if p[0] == ring[-1]:
                    ring += p[1:]
                elif p[-1] == ring[-1]:
                    ring += p[-2::-1]
                else:
                    continue
                pieces.pop(i)
                break
            else:
                print(f"  warning: dropped an unclosed ring of {len(ring)} points")
                ring = None
                break
        if ring and len(ring) >= 4:
            rings.append(ring)
    return rings


def feature(e):
    tags = e.get("tags", {})
    k = kind(tags)
    if k is None:
        return None
    if e["type"] == "node":
        geom = {"type": "Point", "coordinates": [round(e["lon"], 7), round(e["lat"], 7)]}
    elif e["type"] == "way":
        line = pts(e["geometry"])
        closed = e["nodes"][0] == e["nodes"][-1] and len(line) >= 4
        area = closed and k != "street" and (k != "wall" or tags.get("area") == "yes")
        geom = {"type": "Polygon", "coordinates": [line]} if area else {"type": "LineString", "coordinates": line}
    else:
        rings = stitch([pts(m["geometry"]) for m in e["members"]
                        if m["type"] == "way" and m.get("role") in ("outer", "") and m.get("geometry")])
        if not rings:
            return None
        geom = ({"type": "Polygon", "coordinates": rings} if len(rings) == 1 else
                {"type": "MultiPolygon", "coordinates": [[r] for r in rings]})
    props = {"osm": f"{e['type']}/{e['id']}", "kind": k, **{t: tags[t] for t in KEEP if t in tags}}
    return {"type": "Feature", "properties": props, "geometry": geom}


if __name__ == "__main__":
    CACHE.parent.mkdir(exist_ok=True)
    features = [f for f in map(feature, fetch()["elements"]) if f]
    OUT.write_text(json.dumps({"type": "FeatureCollection", "features": features},
                              separators=(",", ":"), ensure_ascii=False))
    counts = Counter(f["properties"]["kind"] for f in features)
    print(dict(counts), f"{OUT.stat().st_size / 1e6:.2f} MB")

    # self-checks
    assert 1900 <= counts["building"] <= 2400, counts
    assert counts["wall"] and counts["gate"] and counts["haram"] == 1, counts
    names = [f["properties"].get(t, "") for f in features for t in ("name", "name:en")]
    assert "Dome of the Rock" in names
    assert any(re.search(r"\bS(ain)?t\.? Anne\b", n) for n in names)
    for f in features:
        g = f["geometry"]
        polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"] if g["type"] == "MultiPolygon" else []
        assert all(r[0] == r[-1] and len(r) >= 4 for p in polys for r in p), f["properties"]["osm"]
    ids = {f["properties"]["osm"] for f in features}
    landmarks = {"Dome of the Rock": "way/4709536", "Dome of the Chain": "way/45099263",
                 "Al-Aqsa Mosque": "way/280309331", "Holy Sepulchre": "way/1022672085",
                 "St Anne": "way/126864879", "Damascus Gate": "way/616186088", "Jaffa Gate": "node/561157424",
                 "Hurva": "way/45081545", "St James Cathedral": "way/265410575", "Redeemer": "way/29268902",
                 "Sabil of Qaitbay": "way/291836733", "Ashrafiyya": "way/291836736",
                 "Western Wall": "way/817206833", "Tower of David": "relation/136164",
                 "Haram": "relation/5862584"}
    missing = {k: v for k, v in landmarks.items() if v not in ids}
    assert not missing, missing
    assert OUT.stat().st_size < 2.2e6

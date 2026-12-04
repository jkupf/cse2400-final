"""Snapshot today's city around the Old City from OpenStreetMap into data/modern.json, for the map's today state.

Run: python3 -I data/build/fetch-modern.py   (delete data/build/cache/overpass-modern.json to re-download)

Covers the terrain's bbox (data/terrain.json), which the map can show to its edges. Features already in
data/oldcity.geojson are dropped, so the two files never draw one building twice. The output is GeoJSON, as
oldcity.geojson, with a `kind` per feature:
  building  Polygon; `osm`, and `height`, `building:levels`, `name`, `name:en` when tagged
  road      LineString; `highway` (its class, for the painted width)
  area      Polygon; `use`: one of the ground covers in USES, for the terrain paint
  tree      Point; OSM natural=tree
Relations keep their outer rings only, as in fetch-osm.py, whose ring stitching this reuses. Coordinates are
rounded to 6 places (about 0.1 m). The raw response is cached in data/build/cache/ and only ever parsed as JSON.
"""
import importlib.util
import json
import sys
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path

HERE = Path(__file__).parent
DATA = HERE.parent
CACHE = HERE / "cache" / "overpass-modern.json"
OUT = DATA / "modern.json"
BBOX = "{0},{1},{2},{3}".format(*json.loads((DATA / "terrain.json").read_text())["bbox"])  # south, west, north, east
ROADS = "motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|pedestrian|footway|steps|path|cycleway|track"
QUERY = f"""[out:json][timeout:180];
(
  way["building"]({BBOX});
  relation["building"]["type"="multipolygon"]({BBOX});
  way["highway"~"^({ROADS})$"]({BBOX});
  way["landuse"~"^(cemetery|grass|recreation_ground|forest|village_green|meadow|orchard)$"]({BBOX});
  relation["landuse"~"^(cemetery|grass|recreation_ground|forest)$"]({BBOX});
  way["amenity"~"^(grave_yard|parking)$"]({BBOX});
  way["leisure"~"^(park|garden|pitch|playground)$"]({BBOX});
  relation["leisure"~"^(park|garden)$"]({BBOX});
  way["natural"~"^(wood|scrub)$"]({BBOX});
  way["place"="square"]({BBOX});
  way["highway"="pedestrian"]["area"="yes"]({BBOX});
  way["area:highway"]({BBOX});
  node["natural"="tree"]({BBOX});
);
out geom;"""
KEEP = ("height", "building:levels", "name", "name:en")
# ground covers, in paint order (later ones over earlier): tag -> use
USES = {
    ("landuse", "cemetery"): "cemetery", ("amenity", "grave_yard"): "cemetery",
    ("landuse", "forest"): "wood", ("natural", "wood"): "wood", ("landuse", "orchard"): "wood",
    ("natural", "scrub"): "scrub", ("landuse", "meadow"): "scrub",
    ("landuse", "grass"): "grass", ("landuse", "village_green"): "grass", ("landuse", "recreation_ground"): "park",
    ("leisure", "park"): "park", ("leisure", "garden"): "park", ("leisure", "playground"): "park",
    ("leisure", "pitch"): "pitch", ("amenity", "parking"): "parking",
    ("place", "square"): "square", ("highway", "pedestrian"): "square", ("area:highway", None): "square",
}

sys.dont_write_bytecode = True  # importing fetch-osm.py would leave a __pycache__ in data/build
spec = importlib.util.spec_from_file_location("fetch_osm", HERE / "fetch-osm.py")
fetch_osm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fetch_osm)


def fetch():
    if not CACHE.exists():
        req = urllib.request.Request(
            "https://overpass-api.de/api/interpreter",
            data=urllib.parse.urlencode({"data": QUERY}).encode(),
            headers={"User-Agent": "palimpsest-build/1.0"})   # Overpass answers 406 without one
        with urllib.request.urlopen(req, timeout=300) as r:
            CACHE.write_bytes(r.read())
    return json.loads(CACHE.read_text())


def r6(line):
    return [[round(x, 6), round(y, 6)] for x, y in line]


def use(tags):
    for (k, v), u in USES.items():
        if k in tags and (v is None or tags[k] == v) and (k != "highway" or tags.get("area") == "yes"):
            return u


def rings(e):
    """The element's outer rings: a closed way's own, or a relation's stitched outers."""
    if e["type"] == "way":
        line = fetch_osm.pts(e["geometry"])
        return [line] if e["nodes"][0] == e["nodes"][-1] and len(line) >= 4 else []
    outers = [fetch_osm.pts(m["geometry"]) for m in e.get("members", [])
              if m.get("type") == "way" and m.get("role") == "outer" and m.get("geometry")]
    return fetch_osm.stitch(outers)


def feature(e):
    tags, osm = e.get("tags", {}), f"{e['type']}/{e['id']}"
    if e["type"] == "node":
        return {"type": "Feature", "properties": {"kind": "tree"}, "geometry": {"type": "Point", "coordinates": [round(e["lon"], 6), round(e["lat"], 6)]}}
    if "building" in tags:
        rs = rings(e)
        if not rs:
            return None
        props = {"osm": osm, "kind": "building", **{t: tags[t] for t in KEEP if t in tags}}
        return {"type": "Feature", "properties": props, "geometry": {"type": "Polygon", "coordinates": [r6(rs[0])]}}
    u = use(tags)
    if u:
        rs = rings(e)
        return rs and {"type": "Feature", "properties": {"osm": osm, "kind": "area", "use": u, **({"name:en": tags["name:en"]} if "name:en" in tags else {})},
                       "geometry": {"type": "Polygon", "coordinates": [r6(rs[0])]}}
    if "highway" in tags and e["type"] == "way":
        return {"type": "Feature", "properties": {"osm": osm, "kind": "road", "highway": tags["highway"]},
                "geometry": {"type": "LineString", "coordinates": r6(fetch_osm.pts(e["geometry"]))}}


if __name__ == "__main__":
    CACHE.parent.mkdir(exist_ok=True)
    old = {f["properties"]["osm"] for f in json.loads((DATA / "oldcity.geojson").read_text())["features"]}
    seen, features = set(), []
    for e in fetch()["elements"]:
        f = feature(e)
        if not f:
            continue
        osm = f["properties"].get("osm")
        # an old-city street stays in oldcity.geojson, where the paint also reads it; a way both area and road is kept once
        if osm and (osm in seen or (osm in old and f["properties"]["kind"] != "area")):
            continue
        seen.add(osm)
        features.append(f)
    OUT.write_text(json.dumps({"type": "FeatureCollection", "features": features}, separators=(",", ":"), ensure_ascii=False))
    counts = Counter(f["properties"]["kind"] for f in features)
    print(dict(counts), dict(Counter(f["properties"]["use"] for f in features if f["properties"]["kind"] == "area")),
          f"{OUT.stat().st_size / 1e6:.2f} MB")

    # self-checks
    assert 3500 <= counts["building"] <= 7000, counts
    assert counts["road"] > 500 and counts["area"] > 20, counts
    assert not any(f["properties"].get("osm") in old for f in features if f["properties"]["kind"] == "building")
    for f in features:
        if f["geometry"]["type"] == "Polygon":
            r = f["geometry"]["coordinates"][0]
            assert r[0] == r[-1] and len(r) >= 4, f["properties"]
    names = {f["properties"].get("name:en", "") for f in features}
    assert any("YMCA" in n for n in names), "the YMCA is a sanity landmark outside the walls"
    assert OUT.stat().st_size < 4e6

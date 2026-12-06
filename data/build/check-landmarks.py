"""Check data/landmarks.json, the landmark-era table.

Asserts that the file parses; every row has non-empty osm, era, name, note
and source; era is one of the six slugs, or "later" for the city as it stands (no minimum); source is an https:// URL; no osm id
repeats; every era has at least 3 rows; and, if data/oldcity.geojson exists,
every row's osm id matches a feature's properties.osm (data/modern.json's too), except rows marked
"build": "hand" (modelled by hand in Phase 4; city.js skips any OSM footprint
of that id). An optional numeric "height" overrides the building's height in
metres. An optional "image" (a path from the repo root, shown in the map's
detail panel) must exist and come with a non-empty "alt". A hand row may name its "module" (js/landmarks/<module>.js; lowercase
letters, digits and hyphens) and an "until" era, strictly later than its own,
when it sinks. Prints counts per era.

Run from anywhere (standard library only):
    python3 -I data/build/check-landmarks.py
"""
import json
import re
from collections import Counter
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent
ERAS = ["herodian", "byzantine", "early-islamic", "crusader", "mamluk", "ottoman"]
FIELDS = ["osm", "era", "name", "note", "source"]

rows = json.loads((DATA / "landmarks.json").read_text(encoding="utf-8"))
assert isinstance(rows, list), "landmarks.json must be a JSON array"

errors = []
for i, row in enumerate(rows):
    for f in FIELDS:
        if not (isinstance(row.get(f), str) and row[f].strip()):
            errors.append(f"row {i}: missing or empty {f!r}")
    if row.get("era") not in ERAS + ["later"]:
        errors.append(f"row {i}: unknown era {row.get('era')!r}")
    if not str(row.get("source", "")).startswith("https://"):
        errors.append(f"row {i}: source is not https://")

errors += [f"row {i}: height must be a positive number" for i, row in enumerate(rows)
           if "height" in row and not (isinstance(row["height"], (int, float)) and row["height"] > 0)]

errors += [f"row {i}: image must be a file in the repo, with a non-empty alt" for i, row in enumerate(rows)
           if "image" in row and not ((DATA.parent / str(row["image"])).is_file() and str(row.get("alt", "")).strip())]

for i, row in enumerate(rows):
    if "module" in row and not (row.get("build") == "hand" and re.fullmatch(r"[a-z0-9-]+", str(row["module"]))):
        errors.append(f"row {i}: module needs \"build\": \"hand\" and a name of [a-z0-9-]")
    if "until" in row and not (row.get("until") in ERAS and row.get("era") in ERAS
                               and ERAS.index(row["until"]) > ERAS.index(row["era"])):
        errors.append(f"row {i}: until must be an era later than {row.get('era')!r}")

ids = Counter(row.get("osm") for row in rows)
errors += [f"duplicate osm id {k}" for k, n in ids.items() if n > 1]

counts = Counter(row.get("era") for row in rows)
errors += [f"era {e} has {counts[e]} rows, needs at least 3" for e in ERAS if counts[e] < 3]

geojson = DATA / "oldcity.geojson"
if geojson.exists():
    features = json.loads(geojson.read_text(encoding="utf-8"))["features"]
    modern = DATA / "modern.json"
    if modern.exists():
        features += json.loads(modern.read_text(encoding="utf-8"))["features"]
    known = {f.get("properties", {}).get("osm") for f in features}
    errors += [f"{row.get('osm')} ({row.get('name')}) not in oldcity.geojson"
               for row in rows if row.get("build") != "hand" and row.get("osm") not in known]
else:
    print("oldcity.geojson not found; skipped the OSM id check")

for e in ERAS + ["later"]:
    print(f"{e:14} {counts[e]}")
print(f"{'total':14} {len(rows)}")

if errors:
    raise SystemExit("FAIL\n  " + "\n  ".join(errors))
print("OK")

"""Snapshot the Art Institute of Chicago objects in data/objects.json: records to data/aic.json, images to assets/aic/.

Run: python3 -I data/build/fetch-aic.py

The AIC API sits behind Cloudflare, which sometimes refuses a browser's request with no CORS header
(seen on the live site, not only on localhost). js/fragments.js still asks the live API first and falls
back to these records, and always shows the image from assets/aic/<id>.jpg, since www.artic.edu's IIIF
server is behind the same Cloudflare. Only public-domain (CC0) objects are kept; the script fails otherwise.
Records are stored exactly as the API returns them, so fragments.js reads both with the same code.
"""
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).parent.parent.parent
FIELDS = "id,title,date_display,medium_display,image_id,is_public_domain"
UA = {"User-Agent": "palimpsest-build (course project)"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        return r.read()


ids = [o["id"] for o in json.loads((ROOT / "data/objects.json").read_text()) if o["museum"] == "aic"]
records, images = {}, ROOT / "assets/aic"
images.mkdir(parents=True, exist_ok=True)
for i in ids:
    rec = json.loads(get(f"https://api.artic.edu/api/v1/artworks/{i}?fields={FIELDS}"))
    o = rec["data"]
    assert o["is_public_domain"] and o["image_id"], f"aic {i} is not public domain or has no image"
    jpg = get(f"https://www.artic.edu/iiif/2/{o['image_id']}/full/400,/0/default.jpg")
    assert jpg[:3] == b"\xff\xd8\xff", f"aic {i}: image is not a JPEG"
    (images / f"{i}.jpg").write_bytes(jpg)
    records[str(i)] = {"data": o}
    print(i, o["title"], len(jpg), "bytes")
(ROOT / "data/aic.json").write_text(json.dumps(records, indent=1, ensure_ascii=False) + "\n")
print(len(records), "records")

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**Palimpsest**: a CSE 2004 final project. A scroll-driven, real-time 3D journey through the Old City of Jerusalem, era by era (Herodian, Byzantine, Early Islamic, Crusader, Mamluk, Ottoman), where the page's own ornament is rewritten with each era. `PROJECT.md` is the source of truth for the concept, the chosen museum objects, the API notes, the build order (phased, each phase with a gate) and the risks. Read it before making design or scope decisions, and update it when a decision changes.

Phase 2 (the city) is built. `index.html` is HTML-first: the story is real `<section class="chapter">` elements, and the 3D canvas sits behind them as an enhancement. `ornament/index.html` is the old specimen page (every era's border, frame, corners, vignette, swatches), kept as a reference.

## Code layout (`js/`)

- `main.js` decides 3D or plain: no WebGL, `prefers-reduced-motion`, or any boot error (a blocked CDN, a failed fetch) adds `no-3d` to `<html>`, and the page reads as plain text. Otherwise it wires Lenis to ScrollTrigger, builds the city and flies the camera. `?debug` exposes `window.__palimpsest`; there, `o` toggles orbit and `p` logs the camera for tuning stops.
- `geo.js`: `project(lon, lat) → [x, z]`, metres around the Dome of the Rock (31.7781, 35.2354). **+x east, +z south, y up, y = real elevation** (about 670–800 m).
- `city.js`: terrain, plus the buildings, walls and gates extruded into seven groups (six eras plus `later`), each one merged mesh with its survey lines. Each group's `userData.rise.value` (0–1) raises it from its own base through a shader `ground` attribute, so animate that rather than `scale.y`. A per-vertex `bid` indexes `userData.buildings` for raycasting.
- `route.js`: one camera stop per chapter id; each chapter's start lands exactly on its stop.

## Data (`data/`)

Static snapshots, built by `data/build/*.py` (standard library only, run with `python3 -I`; raw downloads are cached in the gitignored `data/build/cache/`):
- `fetch-osm.py` → `oldcity.geojson`. Each feature has `osm` ("way/123") and `kind` (building, wall, gate, haram, street). Several city gates aren't tagged as gates in OSM (Zion and Herod's Gates are missing; Jaffa and Dung Gates are points only).
- `build-terrain.py` → `terrain.json`, a 192×192 grid; row 0 is the north edge and the edges are included.
- `landmarks.json` is hand-curated (osm id → era, name, note, source). Optional fields: `"build": "hand"` for a landmark with no OSM footprint, modelled in Phase 4, and `"height"` to override a building's height. **Run `check-landmarks.py` after editing it.**

## Running and deploying

- No build step and no package manager. Plain HTML, CSS and JS. Planned libraries (three.js, GSAP + ScrollTrigger, Lenis) load from a CDN through an import map; pinned versions are in `PROJECT.md`.
- Serve locally over HTTP, not `file://` (fetches and fonts need it): `python3 -m http.server` from the repo root.
- Deploys to GitHub Pages as plain files. Test on the live site, since API CORS behaviour and asset paths can differ from local. Keep all paths relative.
- There are no tests or linter.

## Ornament pipeline (`ornament/`)

All SVG ornament is **generated** by Python scripts in `ornament/build/`. Edit the script and re-run it, never the SVG by hand. Each script's docstring explains its method and how to run it; output paths are relative to the script, so they can run from anywhere.

- `build-mosaics.py` → Byzantine and Early Islamic `border/*.svg`. The other four borders are hand-maintained SVGs.
- `build-corners.py` → `corner/*.svg`, cut from the borders, so **re-run it after any border changes**.
- `build-textures.py` (Herodian, Crusader, Mamluk) and `build-tile-textures.py` (Byzantine, Early Islamic, Ottoman) → `texture/*.svg`, seamless tiles.
- `build-vignettes.py` → `vignette/*.svg`, all in one shared isometric projection (+x east, +y south, light from top left) so they can sit together on the map.
- `build-herodian-font.py` → `type/herodian-scroll.woff2`. Needs fontTools, brotli and skia-pathops in a throwaway venv (see its docstring). These are build-time only, never site dependencies. The others use only the standard library.

Conventions shared across the pipeline:
- In the SVG lighting filters, **alpha encodes height, not transparency**. Shapes are drawn as height maps that the filter lights.
- Geometry is fixed: borders are 48px tall and repeat every 192px; frame sides must be 48px plus whole 192px repeats so they meet the corners (see the `.frame` CSS in `index.html`). The other three corners are the top-left one **rotated, never mirrored**, and each corner needs `will-change: transform`, because Chrome blacks out the lighting filter when it draws the SVG already rotated.
- `ornament/palette.css` holds the era colour variables (`--<era>-ground`, `--<era>-ink`, accents). Values match the border SVGs, and each ink passes WCAG AA on its ground. Keep the CSS and the scripts in agreement when changing a colour.
- `ornament/type/type.css` gives the era heading classes (`.h-herodian` … `.h-ottoman`). Only the letterforms are borrowed; headings stay in English.

## External APIs: gotchas already found

Details are in the APIs section of `PROJECT.md`. The ones that bite:
- **Met**: object records from `/v1/objects/{id}`; search moved to `/v1.1/search`. Chosen objects must be `isPublicDomain: true` with a `primaryImageSmall`.
- **Cleveland**: always append `?src=palimpsest` to `/api/artworks/{id}`. Its Cloudflare cache ignores `Origin`, so without it a cached response can arrive with no CORS header.
- **AIC**: IIIF region crops return 403; crop the full image in CSS instead.
- **V&A**: images are non-commercial, not public domain, so credit the V&A on each card.
- **Overpass / terrain**: fetched once and shipped as static data (`data/oldcity.geojson`, a heightmap), never queried live.

## Project constraints

- `inspiration/` (reference photos, `notes.md` with image credits) and `rubric.html` are gitignored and exist only locally. The photos are reference only (mostly CC BY-SA) and must not ship; 3D surfaces come from CC0 libraries.
- From the rubric: all content in English, no login or email collection, title, meta description and valid HTML. Embedded widgets don't count toward the API or interactivity requirements.
- Required behaviours that are easy to lose (listed in `PROJECT.md`): a `prefers-reduced-motion` / no-WebGL fallback with the same content, real HTML buttons over the canvas for keyboard use, and phone performance.
- Jerusalem's history is contested: give each community's history equal care, keep to architecture and craft, and source every landmark–era claim.
- The commit history is graded, so commit small and often.

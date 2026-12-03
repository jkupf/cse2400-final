# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**Palimpsest**: a CSE 2004 final project. A scroll-driven, real-time 3D journey through the Old City of Jerusalem, era by era (Herodian, Byzantine, Early Islamic, Crusader, Mamluk, Ottoman), where the page's own ornament is rewritten with each era. `PROJECT.md` is the source of truth for the concept, the chosen museum objects, the API notes, the build order (phased, each phase with a gate) and the risks. Read it before making design or scope decisions, and update it when a decision changes.

Phases 2 (the city) and 3 (the story) are built. `index.html` is HTML-first: the story is real `<section class="chapter">` elements, and the 3D canvas sits behind them as an enhancement. `ornament/index.html` is the old specimen page (every era's border, frame, corners, vignette, swatches), kept as a reference.

## Code layout (`js/`)

- `main.js` decides 3D or plain: no WebGL, `prefers-reduced-motion`, or any boot error (a blocked CDN, a failed fetch) adds `no-3d` to `<html>`, and the page reads as plain text. Otherwise it wires Lenis to ScrollTrigger, builds the city and flies the camera. `?debug` exposes `window.__palimpsest` (renderer, camera, scene, tour, groups, lenis, sun, and `story.active`, the active chapter index); there, `o` toggles orbit and `p` logs the camera for tuning stops.
- `geo.js`: `project(lon, lat) → [x, z]`, metres around the Dome of the Rock (31.7781, 35.2354). **+x east, +z south, y up, y = real elevation** (about 670–800 m).
- `city.js`: terrain (a procedural Judean-hills shader, no texture file), plus the buildings and the Haram's gates extruded into seven groups (six eras plus `later`), each one merged mesh with its survey lines. Each group's `userData.rise.value` (0–1) raises it from its own base through a shader `ground` attribute, so animate that rather than `scale.y`. A per-vertex `bid` indexes `userData.buildings` for raycasting. Lighting is PBR (`MeshStandardMaterial`, neutral tone mapping, a `SunLight` with cascaded shadows, and the CC0 noon sky image `assets/hdri/qwantani_noon_1k.hdr` as `scene.environment`, loaded after the first frame by `main.js`; if it fails, the hemisphere fill carries on and the page never drops to `no-3d`). `loadStone()`, also called after the first frame, loads the stone textures all or nothing and then switches every stone material over; until then, or if any file fails, the plain stone renders. A per-vertex `mason` picks large blocks (1: walls, gates, Herodian) or the larger reused ashlar (2: the Haram, low courses near the Citadel) over bricks (0). Roofs in `later` over 20 m² get a 0.6–1 m parapet, and their roofs go to `fabric.js`. One skip set (`GATE_IDS` plus every `"build": "hand"` osm id) drops the OSM footprints that `walls.js` and the landmark modules replace. `buildCity` also returns `loadLandmarks()` (called after the first frame by `main.js`) and `landmarks`, the list it fills: `{ name, era, until, sink, rise, group, setEra }` per loaded module. For each `landmarks.json` row with `"build": "hand"` and a `"module"`, it imports `js/landmarks/kit.js` and `js/landmarks/<module>.js`, whose `build(kit)` (may be async) returns `{ group, era?, until?, anchor: [lon, lat], heading, base?, setEra? }`; era and until fall back to the row's. The group is set at `project(anchor)`, at `base` or the terrain height there, turned so its −z faces `heading` (compass degrees), and appended to its era's group after children 0 and 1. Its `rise.value` is read-only: the era group's rise × its own `sink.value` (1 until step 5 lowers it), so animate `sink`, never `rise`. A module that fails to import or throws is logged and skipped, and never adds `no-3d`.
- `walls.js`: Suleiman's walls and the eight city gates (Ottoman brief §1–2). The OSM wall ways are chained into one circuit (plus the Haram's south and east sides, where OSM tags no wall; the only break is the 1898 breach at Jaffa Gate) and swept as one profile with a batter, walkway and parapet, its top held near level while the ground falls. Towers are the outward jogs OSM traces in the wall line, raised into solid blocks, plus box towers every 100 m between them (40 in all). Merlons are one `InstancedMesh` on the `ottoman` group's own stone and depth materials, after children 0 and 1. Gates are snapped to the circuit from the brief's coordinates and keep the OSM id of the feature they replace (`GATE_IDS`, which `city.js` skips), so `landmarks.json` places them in its era: the Golden Gate is Byzantine, open, with its 1541 blocking a separate `ottoman` piece. Each era's gate openings share one dark mesh, named `openings`. Pieces carry their own per-vertex `ground` and `mason`, which `city.js`'s `add()` keeps. `mason = 2` marks the larger reused ashlar low in the wall along the Haram and the Citadel. The wall vertices still go to `dressFabric` as the circuit.
- `landmarks/kit.js`: the toolkit handed to each landmark module: `finish`, `merge`, `archPoints`, `archWall`, `arcade`, `dome`, `ashlar`, `column`, `colonnade` (InstancedMesh), `muqarnas`, plus `heightAt`, `platformTop`, `project`, and material makers bound to that landmark's rise: `stone()` (through `stoneChunk`, pushed onto `stoneMaterials` in `shading.js`, starting with the textures if they're already loaded), `gold()`, `lead()` and `tile()` (a `CanvasTexture` from `ornament/texture/ottoman-texture.svg`, plain blue until it loads or if it fails). Each builder's comment gives its units and axes. Models are in metres, +x east, −z north, y = 0 at the base. Make materials through the kit, or the model won't rise or sink.
- `fabric.js`: the background city's roofscape and windows, on `later` only: domes by quarter, inside the walls only (the quarter lines are estimates from two gates; the circuit is the walls' convex hull), water tanks, south-tilted solar panels and window recesses on street façades. There is one `InstancedMesh` per prop, appended after the stone mesh and survey lines (`story.js` reads those as children 0 and 1). Every choice is seeded from the building's osm id. Each instance rises with its roof through a per-instance `ground`, set so `riseChunk` squashes it to the building's base.
- `shading.js`: the GLSL patches shared by the city and the landmarks. `riseChunk(rise)` is the rise, `stoneChunk(rise)` adds weathered limestone (per-building tone from `bid`, grime at the foot, baked occlusion from a `crowd` attribute) and, once `stoneMaps` is filled and the `STONE_TEX` / `STONE_NOR` defines are on, world-planar textures that modulate that tone (roofs, where the world normal's y > 0.7, take tiles; walls take bricks or blocks), fading toward their average as each repeat shrinks on screen. `heightFog()` patches three's fog chunks once into exponential haze that thins with height. `stoneChunk` maps an `InstancedMesh` through each instance's own matrix, so instanced stone props (merlons, colonnades) take it too. Any new material must go through these, or it won't rise, sink or haze.
- `route.js`: one camera stop per chapter id, each with a `sun` (direction, colour, intensity); each chapter's start lands exactly on its stop.
- `story.js` (3D only): the scroll choreography. It handles rises, the active era (`setActive`: limestone recede, `html[data-era]`, which also skins the era timeline in `css/site.css`), the progress bars, the timeline's Lenis glide and the opening clip, plus `tick(u)`, called each frame before render, for the light lerp (sun, hemisphere fill and haze) and for projecting each chapter's object list to its landmark.
- `fragments.js` (both modes, and it must import nothing from the CDN): fetches `data/objects.json`, normalises the four museum APIs to `{ title, date, medium, image, url, credit }` and fills each chapter's `.fragments` list with buttons that open the shared `<dialog id="fragment">`. `main.js` stops Lenis while the dialog is open.

## Data (`data/`)

Static snapshots, built by `data/build/*.py` (standard library only, run with `python3 -I`; raw downloads are cached in the gitignored `data/build/cache/`):
- `fetch-osm.py` → `oldcity.geojson`. Each feature has `osm` ("way/123") and `kind` (building, wall, gate, haram, street). Several city gates aren't tagged as gates in OSM (Zion and Herod's Gates are missing; Jaffa and Dung Gates are points only).
- `build-terrain.py` → `terrain.json`, a 192×192 grid; row 0 is the north edge and the edges are included.
- `objects.json`: the 29 chosen museum objects, `{ era, museum: met|aic|cma|vam, id }`.
- `landmarks.json` is hand-curated (osm id → era, name, note, source). Optional fields: `"build": "hand"` for a landmark modelled by hand in Phase 4 (its OSM footprint, if any, is skipped), with `"module"` naming `js/landmarks/<module>.js` and `"until"`, the later era in which it sinks; and `"height"` to override a building's height. **Run `check-landmarks.py` after editing it.**

## Running and deploying

- No build step and no package manager. Plain HTML, CSS and JS. Planned libraries (three.js, GSAP + ScrollTrigger, Lenis) load from a CDN through an import map; pinned versions are in `PROJECT.md`.
- Serve locally over HTTP, not `file://` (fetches and fonts need it): `python3 -m http.server` from the repo root.
- Deploys to GitHub Pages as plain files. Test on the live site, since API CORS behaviour and asset paths can differ from local. Keep all paths relative.
- There are no tests or linter.

## Textures (`assets/tex/`)

CC0 JPGs (credits in `PROJECT.md`): `<set>_<map>_<size>.jpg`, where set is bricks, blocks, tiles or plaster; map is col (sRGB), nor (GL normal) or arm (AO/rough/metal, linear); size is 1k or 512. Phones (`pointer: coarse`) load the 512 set and no normal maps, so there is no `nor_512`. Plaster ships without a colour map: its tan would darken the whitewashed domes. Tiles143 has no AO map, so its arm red channel is white. To add a set, unpack the download into its own empty directory outside the repo and copy in only the JPGs you ship.

## Ornament pipeline (`ornament/`)

All SVG ornament is **generated** by Python scripts in `ornament/build/`. Edit the script and re-run it, never the SVG by hand. Each script's docstring explains its method and how to run it; output paths are relative to the script, so they can run from anywhere.

- `build-mosaics.py` → Byzantine and Early Islamic `border/*.svg`. The other four borders are hand-maintained SVGs.
- `build-corners.py` → `corner/*.svg`, cut from the borders, so **re-run it after any border changes**.
- `build-textures.py` (Herodian, Crusader, Mamluk) and `build-tile-textures.py` (Byzantine, Early Islamic, Ottoman) → `texture/*.svg`, seamless tiles.
- `build-vignettes.py` → `vignette/*.svg`, all in one shared isometric projection (+x east, +y south, light from top left) so they can sit together on the map.
- `build-herodian-font.py` → `type/herodian-scroll.woff2`. Needs fontTools, brotli and skia-pathops in a throwaway venv (see its docstring). These are build-time only, never site dependencies. The others use only the standard library.

Conventions shared across the pipeline:
- In the SVG lighting filters, **alpha encodes height, not transparency**. Shapes are drawn as height maps that the filter lights.
- Geometry is fixed: borders are 48px tall and repeat every 192px; frame sides must be 48px plus whole 192px repeats so they meet the corners (see the `.frame` CSS in `ornament/index.html`). The other three corners are the top-left one **rotated, never mirrored**, and each corner needs `will-change: transform`, because Chrome blacks out the lighting filter when it draws the SVG already rotated.
- `ornament/palette.css` holds the era colour variables (`--<era>-ground`, `--<era>-ink`, accents). Values match the border SVGs, and each ink passes WCAG AA on its ground. Keep the CSS and the scripts in agreement when changing a colour.
- `ornament/type/type.css` gives the era heading classes (`.h-herodian` … `.h-ottoman`). Only the letterforms are borrowed; headings stay in English.

## External APIs: gotchas already found

Details are in the APIs section of `PROJECT.md`. The ones that bite:
- **Met**: object records from `/v1/objects/{id}`; search moved to `/v1.1/search`. Chosen objects must be `isPublicDomain: true` with a `primaryImageSmall`.
- **Cleveland**: its cache ignores `Origin`, so any request without one (a curl, a link checker) caches a copy with no CORS header at that exact URL. `fragments.js` asks for `?src=palimpsest-<load id>`, unique per page load. Never curl the site's own URL pattern without `-H 'Origin: …'`.
- **AIC on localhost**: Cloudflare 403s `api.artic.edu` (no CORS header) from localhost, even in a real browser, so locally the Herodian cards and the Byzantine amphoriskos are missing; from the live site it gets through. Check them there, or in Playwright proxy `api.artic.edu` and `www.artic.edu` through `page.request`.
- **AIC**: IIIF region crops return 403; crop the full image in CSS instead.
- **V&A**: images are non-commercial, not public domain, so credit the V&A on each card.
- **Overpass / terrain**: fetched once and shipped as static data (`data/oldcity.geojson`, a heightmap), never queried live.

## Project constraints

- `inspiration/` (reference photos, `notes.md` with image credits) and `rubric.html` are gitignored and exist only locally. The photos are reference only (mostly CC BY-SA) and must not ship; 3D surfaces come from CC0 libraries.
- From the rubric: all content in English, no login or email collection, title, meta description and valid HTML. Embedded widgets don't count toward the API or interactivity requirements.
- Required behaviours that are easy to lose (listed in `PROJECT.md`): a `prefers-reduced-motion` / no-WebGL fallback with the same content, real HTML buttons over the canvas for keyboard use, and phone performance.
- Jerusalem's history is contested: give each community's history equal care, keep to architecture and craft, and source every landmark–era claim.

# Phase 4: the landmarks, photo-real

## Context

Phase 4 in `PROJECT.md` is "the lost buildings and the detailed landmark models, era materials and ornament textures, then the strata moment". Today every building is flat clay (MeshLambert, one colour per era, survey lines), the walls are 12×3 m boxes, four gates are missing, and the Herodian and Byzantine stops "only stand out by colour". The user wants the landmarks **as photo-realistic as possible**, built from extensive real-world research.

Decisions already taken with the user:
- **Whole city realistic**: landmarks get detailed models; the ~2,100 background buildings also get real materials, roof domes and clutter. The clay+survey-line look is retired (survey lines kept only while a group is rising).
- **Procedural three.js**: every landmark is a JS module that builds geometry from measured dimensions; CC0 PBR textures and a CC0 HDRI ship in the repo. No Blender, no glTF pipeline.
- **Lost buildings sink when replaced**: each hand-built landmark carries an `until` era and lowers back into the ground when its successor rises (the Temple sinks as the Dome of the Rock rises; Constantine's Holy Sepulchre sinks as the Crusader one rises).

Research: seven agents produced cited briefs, one per era plus rendering and assets. They are in `docs/research/`; read the relevant one before building anything.

## Approach

### 0. The research (`docs/research/`)
Done: the seven briefs are saved in `docs/research/{herodian,byzantine,early-islamic,crusader,mamluk,ottoman,rendering}.md`, with dimensions, colours, cited sources, reference image URLs, `[est.]` flags and open disagreements. Each landmark module cites its brief in a one-line header comment. Commit them first, on their own.

### How the work is split
I build the shared parts myself: step 1, `kit.js`, the landmark loader in `city.js`, the era hooks in `story.js`, and `landmarks.json`. Then **one subagent per landmark module**, in parallel. Each reads its `docs/research` file and writes only its own `js/landmarks/<name>.js` (and its canvas-texture code), so file ownership never overlaps and no worktrees are needed. I review each module against the reference photos, wire it in and commit it separately.

Commits: small, staged by file name. Leave the user's uncommitted FOV change in `js/main.js` alone. Per the user's CLAUDE.md, no Co-Authored-By trailer and no mention of AI.

### 1. Rendering foundation (whole city) — biggest realism per cost
In `js/main.js` / `js/city.js` / `js/story.js`:
1. `renderer.toneMapping = THREE.NeutralToneMapping` (keeps era colours), sRGB output. Then retune every `sun` in `js/route.js`.
2. `MeshLambertMaterial` → `MeshStandardMaterial` for buildings and terrain. The existing `riseChunk` / `terrainChunk` patches use chunks that exist in Standard (checked by the research agent); keep `customDepthMaterial`.
3. Environment light: Poly Haven `qwantani_noon` 1K `.hdr` (1.4 MB, CC0) → `HDRLoader` (not deprecated `RGBELoader`) → PMREM → `scene.environment` only; background stays the haze colour. Per chapter, `story.tick` rotates `scene.environmentRotation` to match the sun and sets `environmentIntensity`; the hemisphere fill drops accordingly.
4. Shadows (three is pinned to 0.187.0 in `index.html`; `SunLight.js` and `HDRLoader.js` were confirmed on jsDelivr at that version): replace the `DirectionalLight` with `SunLight` (`three/addons/lights/SunLight.js`, built-in cascades). It has no target: `story.js` sets its direction from `position`. Desktop 2 cascades × 2048; phones 1 × 1024 or off. `shadowMap.autoUpdate = false`, refresh only while sun or rises change. Note `PCFSoftShadowMap` is gone in r187: PCF + `shadow.radius`.
5. Per-building variation in the shared building shader (extend `riseChunk` into one `stoneChunk`): albedo × `0.85 + 0.3·hash(bid)`, a small hue shift cream↔honey↔grey, ~40 m world noise for bleaching/soot, a grime band `smoothstep(ground, ground+3, y)`. Base albedos from the briefs: clean limestone `#D9C8B1`–`#EBD5B3`, weathered `#B9A88C`, grime `#7E715D`.
6. Baked vertex AO: an `ao` attribute per vertex (darker at a wall's foot, darker for buildings with crowded neighbours) multiplied into indirect light. Zero runtime cost, works on phones.
7. Aerial perspective: replace linear `Fog` with height-aware exponential fog (patched `fog_fragment`), tinted toward the sun colour when looking into the sun.
8. First view stays light: the HDRI and textures load after the first frame, and plain materials render until they arrive. A failed load keeps the plain materials and never adds `no-3d`.
9. Phones (`(pointer: coarse)`, already used): DPR ≤ 1.5, no AO pass, 512 px textures, no normal maps.
10. Desktop only, last: N8AO at half res (needs `postprocessing` 6.39.6 + `n8ao` 2.1.0 in the import map, plus a `three/examples/jsm/` mapping). Added only if the baked AO isn't enough.

### 2. Background city fabric (`js/city.js`, `later` and era groups)
- Keep ExtrudeGeometry's UVs (stop deleting `uv` at `city.js:143`): they are already metres. Rewrite the `BoxGeometry` pieces' UVs in metres so `mergeGeometries` still matches. Walls vs roofs branch in the shader on `normal.y > 0.7` — one draw call per group stays.
- Textures (CC0, shipped in `assets/tex/`, 1K desktop / 512 phone, colour + normal + packed ARM): walls Poly Haven `white_sandstone_bricks_03`; city walls and Herodian masonry `large_sandstone_blocks_01`; paving and the Haram platform ambientCG `Tiles143`; plaster `white_plaster_rough_01`. Gold and lead are plain material values (gold `#e2b04a` metal 1 rough 0.25; lead `#6f7378` metal 0.8 rough 0.55). Ottoman tile: a `CanvasTexture` drawn from `ornament/texture/ottoman-texture.svg`. Anisotropy 8.
- Roofscape rules (Ottoman brief §6): ~30–50 % of roofs in the Muslim/Christian Quarters carry 1–3 shallow whitewashed domes (3–5 m across, 0.8–1.5 m rise), fewer in the Jewish Quarter; 0.6–1 m parapets; 0–2 water tanks and a south-tilted solar panel per roof in the `later` group only. One `InstancedMesh` per prop type, seeded by `bid` so it's stable.
- Window recesses: dark inset quads instanced along long façades (0.8×1.4 m every ~3 m on upper floors) — visible from the close stops.

### 3. Walls and gates (`js/walls.js`, new; replaces the plain wall boxes in `city.js`)
- Top of wall held near level while ground falls (5–15 m), 2.5 m thick, slight batter at the foot, walkway + 0.6 m parapet.
- Square towers every 80–100 m along the OSM line, projecting 3–6 m, 1–3 m above the wall.
- Merlons as one `InstancedMesh`: ~1.1 m wide, 1.6 m tall, 1.7 m pitch, slightly rounded caps.
- Larger drafted-margin courses low in the wall near the Citadel and along the Haram (reused Herodian stone).
- Gates, snapped to the wall polyline from the brief's coordinates: Damascus (42 m façade, 16.8 m to the crown, two towers, recessed pointed arch, spiked crown to ~19–20 m), Jaffa (L-shaped, ~12 m, the 1898 breach beside it), Zion, Dung (4.5 m opening), Lions' (13.7 m), Herod's, New (1889, no tower), Golden (on the `haram` outline: 24×17 m, two arches — open for Byzantine, blocked from 1541 — two low roof domes).

### 4. Landmark models (`js/landmarks/<name>.js`, one module each)
Shared toolkit in `js/landmarks/kit.js`: pointed/round arch extrusions, lathed domes from a profile, an arcade builder, a drafted-ashlar block, a colonnade builder (InstancedMesh), a `muqarnas` stepped-hood approximation. Each module exports `build(kit) → { group, era, until?, anchor:[lon,lat], heading }`; `city.js` places it with `project()` and terrain height and puts it in its era's group (or a per-landmark rise for `until` buildings). The hand-built entries get `"build": "hand"` in `data/landmarks.json`; run `check-landmarks.py`.

Ordered by importance (the Dome of the Rock is the hero of the whole site):
1. **Dome of the Rock** (Creswell via the brief). Centre at scene **(−9.9, +9.1)**, not the origin; octagon rotated so corners sit at azimuth 13.5° + 45°k (≈9° skew, shared by the whole Haram) — build from the brief's vertex list. Side 20.59 m (49.71 m across the flats); wall 9.5 m + 2.6 m parapet = 12.1 m. 7 bays per face at 2.94 m: end bays blind, door in the middle of the N/E/S/W faces, 36 windows (pointed, ~1.8×3.3 m, 0.3 m reveals). Zones: marble dado 0.5–4.3 m (`#dcd8ce`), tiled arcade 4.3–9.5 m, parapet with the cobalt inscription band (~1 m). Ambulatory lean-to roof to ~13.3 m. Drum ~22.5 m outer Ø, 16 windows, tiled, to ~19.4 m, gilded cornice ring. Outer dome 22.6 m Ø, lathed from the brief's 17-point profile (rise/r ≈ 1.19), apex ~33.5 m; gold metal (F0 `#ffe39d`, roughness 0.25–0.4 varied per plate, ~80×18 plates with dark seams); finial of three bulbs + crescent to ~38 m. Four porches (south: colonnade ~9×3 m; others check photos first). Tiles: generated canvas texture in the brief's glaze colours (cobalt `#1f2f8f`, turquoise `#2fa3c0`, white, yellow, green). Era states: Early Islamic = marble dado + **glass mosaic** above (pre-1545), lead-and-gilt dome; Crusader = gilded ball + cross; Mamluk = as Early Islamic; Ottoman = tile skin + (pre-1959) blackened-lead dome — or keep the gilded present-day dome as the closing view; decide at build time and note it. Also from the brief: the **upper platform** (+4 m, ~125×170 m, pale paving) with the **eight arcades** (qanatir) at their OSM positions (columns/heights per its table); the **Dome of the Chain** at (31.8, 2.3): 11-sided outer arcade + 6 inner columns, 14 m Ø, hexagonal tiled drum, ribbed lead dome, apex ~11.3 m; **al-Aqsa** 83×56 m, axis 170°, seven aisles, gabled lead nave, grey lead dome at the south end (~11–12 m Ø, unverified), 7-arch north porch; cypresses in the lower court. The current OSM extrusions of these (heights 17/9/20/6) are skipped in favour of the models.
2. **Herodian Temple Mount** (the buildings on the platform sink at Byzantine; see step 5): Temple centred on the Rock per Ritmeyer (stated as one reconstruction), T-plan 100×100×100 cubits at 0.525 m, gold front `#D4AF37`, white stone `#EEE8DA`; inner courts per Middot (axis table in the brief); Royal Stoa per Peleg-Barkat (38 m wide, 3 rows × 54 columns at 3.2 m, flat roof, nave 14.3 m); double porticoes elsewhere (13 m monolith columns, 15.75 m deep); pilastered upper wall (1.4 m pilasters, ~3.8 m bay, ~10–12 m tall); Robinson's Arch (12 m N of SW corner, 13–15 m span, 15.2 m wide, crown 17.5 m above street) + L-stair over six stepping vaults + the 10 m street with 3 m shops; Wilson's Arch (13 m span, 7.5 m bridge); southern stair (64 m wide, 30 steps) to the Double and Triple Gates; Antonia (Murphy-O'Connor footprint ~112×40 m, Netzer tower heights).
3. **Byzantine**: Constantine's Holy Sepulchre (until crusader; east→west: propylaea + steps on the Cardo, atrium, Martyrium 40×58 m 5-aisle 22 m nave lead roof apse **west**, Triportico with Golgotha rock, Anastasis rotunda 34 m Ø with 18 supports and a ~21 m dome); the Nea (146.5×57.8 m incl. atrium, tile roof, vaulted substructure standing proud of the ~30 m fall to the SE); the Cardo (12 m roadway, 5 m columns at 5.77 m, 5 m porticoes with red tile roofs, Damascus Gate plaza column); the Temple Mount shown empty (no Dome yet).
4. **Crusader**: Holy Sepulchre as standing (twin pointed portals, right one blocked, cornice ~17–19 m, Immovable Ladder; bell tower ~29 m, red tile hipped roof; rotunda dome 20.9 m Ø ribbed blue-grey `#626c7c`; Katholikon dome on a tall windowed drum + gilded cross; flat roof terraces with the Ethiopian court and its plastered dome); St Anne (36.6×20.1 m, no tower, saucer dome, three-sided apse); St James (low six-rib dome — placeholder until a roof photo confirms); St Mary of the Germans as a ruin.
5. **Mamluk**: Sabil of Qaitbay (13.28 m; base 4.6×4.8×7.65 m; transition, drum, 3.1 m ogive dome with arabesque normal map, bronze finial); Bab al-Qattanin portal (13–15 m, muqarnas hood, rose/black/cream voussoirs) and the 94.5 m vaulted market with 6 oculi; Ashrafiyya (25 m façade); western riwaq arcade (~4 m bays, 5.5 m arches); Ghawanima (38.5 m, six storeys) and Silsila (~35 m) minarets; Citadel with the Phasael base (22×18×20 m) and the Ottoman minaret (~27 m). Ablaq colours: red `#C27A68`, black `#2E2B28`, cream `#E3D3BC`, only on portals and voussoirs.
6. **Ottoman**: the walls and gates (step 3); Hurva (24 m to the dome top, four corner piers with arches, 12-window drum); Redeemer tower (40 m); Dome of the Prophet; Christ Church.

### 5. Lost buildings sink, and landmarks change with the era (`js/story.js`)
- **Sinking.** Each hand-built landmark gets a rise uniform like the groups. `until: <era>` landmarks run their rise 1→0 on that era's chapter, using the same ScrollTrigger pattern that raises groups today, and rise again when scrolling back.
  - `until: byzantine` (destroyed in 70 CE): the Temple and its courts, the Royal Stoa and porticoes, the Antonia, and Robinson's stair. The retaining walls stay.
  - `until: crusader`: Constantine's Holy Sepulchre.
  - `until: early-islamic`: the Nea (in ruins by the Early Islamic period; check the date in the brief).
- **Era variants.** Some landmarks change in place instead of being replaced. Each module may export `setEra(era)`, which toggles its sub-meshes, and `setActive(i)` in `story.js` calls it for every landmark:
  - Dome of the Rock: mosaic and lead-and-gilt dome; the Crusader ball and cross; tiles from 1545.
  - Golden Gate: open, then blocked from 1541.
  - Holy Sepulchre: the Crusader state (timber cone over the rotunda, taller bell tower with a cupola) before today's state (Ottoman chapter).
- OSM footprints that a hand model replaces are skipped in `city.js` by osm id, so nothing doubles up.

### 6. The strata moment (last step, the Phase 4 gate)
After the landmarks are in: the six era layers split apart vertically, labelled, then settle, as in the KNOB reference. It reuses the per-group and per-landmark rises. The exact choreography gets planned once the models exist.

## Critical files
- `js/main.js` (renderer, tone mapping, import map additions, phone switches), `index.html` (import map)
- `js/city.js` (materials, UVs, variation/AO shader, roofscape instancing, placing hand landmarks, skipping replaced footprints)
- `js/story.js` (SunLight direction, environment rotation, landmark rises incl. sinking), `js/route.js` (retuned suns)
- New: `js/walls.js`, `js/landmarks/kit.js`, `js/landmarks/*.js`, `assets/tex/*`, `assets/hdri/qwantani_noon_1k.hdr`, `docs/research/*.md`
- `data/landmarks.json` (+ `build: "hand"`, `until`), then `data/build/check-landmarks.py`
- `PROJECT.md` (Phase 4 decisions: whole-city realism, procedural, sink-when-replaced, asset credits list for the About page), `CLAUDE.md` code layout

## Verification
- `python3 -m http.server`, then Playwright at `?debug`: screenshot every chapter stop (desktop 1440×900 and a 390×844 phone viewport), compare against the reference photos in `docs/research/`. Use `p` to log the camera and `window.__palimpsest` to fly close to each landmark.
- Check each lost building sinks on its successor's chapter and rises again when scrolling back.
- Performance: `renderer.info` draw calls and triangles per stop (budget < 100 calls, < 500k tris on phone), frame time on a real phone on the live site, each step.
- `prefers-reduced-motion` and no-WebGL paths still read as plain text (no new boot error paths: HDRI/texture load failures must fall back to plain materials, not `no-3d`).
- Commit after each landmark or step; deploy and check live (CORS/asset paths).


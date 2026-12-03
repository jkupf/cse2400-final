# Rendering and assets

Research brief for Phase 4 (2026-12-02). Hex colours are estimates or photo samples; figures marked [est.] or [derived] are not from a published source.

I've put together the brief below, but haven't built or rendered any of it in your scene. Every asset name, version and file size was checked against the Poly Haven, ambientCG, npm and jsDelivr APIs, and I looked at the preview thumbnails myself. The phone budgets in §5 are rules of thumb, not measurements.

**The main finding:** your camera sits 150–1200 m from the buildings. At that distance a stone texture that repeats every 3–4 m blurs down to its average colour. Most of the realism will come from tone mapping, shadows, ambient occlusion, colour variation between buildings and haze; textures come late in the ranking.

---

## 0. Facts about three r187 to know first

- **`PCFSoftShadowMap` has been removed.** r187 quietly falls back to `PCFShadowMap` and prints a warning. Use PCF with `shadow.radius`, or VSM.
- **`RGBELoader` is deprecated (r180).** Use `HDRLoader` from `three/addons/loaders/HDRLoader.js`.
- **`SunLight` is new in r186.** Import it from `three/addons/lights/SunLight.js`. It is a directional light with built-in cascaded shadows: 2 cascades, 1024² each, blended at the seams. It is meant for large scenes like yours, and works with the plain WebGLRenderer (example: https://threejs.org/examples/webgl_lights_sunlight.html).
  - It has **no target**. Its direction comes from `position`, shining towards the origin. `story.js:82` currently sets `sun.position` relative to `sun.target`, so that has to change.
  - It should replace the older `three/addons/csm/CSM.js`, which still ships but patches the global ShaderChunk.
- **Avoid TSL with WebGLRenderer.** It only works through the experimental `three/addons/tsl/WebGLNodesHandler.js`. That pulls in the whole `three/webgpu` build, and its own notes list no VSM shadows, no MRT and no transmission. Keep using GLSL `onBeforeCompile`.
- **`Clock` is deprecated (r183).** Use `THREE.Timer`.
- **Your renderer sets no `toneMapping`.** Turning it on is the cheapest realism win, but it changes how every hand-tuned sun colour and era palette looks, so plan a retuning pass.

## 1. Ranking: realism gained per cost

| # | Change | Gain | Phone cost | Notes |
|---|---|---|---|---|
| 1 | Tone mapping + IBL environment + switch to `MeshStandardMaterial` | Very high | Low | §3a, §2 |
| 2 | Colour and roughness variation per building, from `bid` and world-space noise | High | ~0 | Breaks the "one plastic mesh" look |
| 3 | Baked vertex AO: darker at the base, darker in tight courtyards | High | 0 at runtime | §3d |
| 4 | Aerial perspective: height-aware, tinted, sun-direction-aware fog | High | ~0 | §3f |
| 5 | `SunLight` cascaded shadows | High | Medium | Desktop: 2048 per cascade. Phone: 1024, or off |
| 6 | Instanced detail: merlons, domes, window recesses | Medium–high | Low | §3g |
| 7 | PBR textures with world-scale UVs, 512 px on phones | Medium (mostly close stops) | Medium memory | §1 assets, §3b |
| 8 | N8AO screen-space AO at half resolution | Medium | High on phones | Desktop only |
| 9 | Normal maps | Low beyond ~300 m | Medium | Close stops only |

## 2. Assets (all CC0, verified to exist)

Sizes are the JPG files you would actually ship: colour + normal (GL) + packed AO/roughness/metal, summed. For ambientCG, the zip is about 3× larger because it also holds displacement, NormalDX and preview files you won't ship.

**Ship them from your repo, don't hotlink.** Poly Haven file URLs follow `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/<id>/<id>_{diff,nor_gl,arm}_1k.jpg`. Poly Haven also lists each texture's real-world size, which tells you how to set `repeat`.

**Jerusalem ashlar walls (meleke, cream to gold).** Choose for coursing pattern and relief, then tint the colour map towards your palette:
- **Poly Haven `white_sandstone_bricks_03`**: neat running-bond courses, the best ashlar look. Covers 2 × 2 m. 1K ≈ 1.3 MB, 2K ≈ 5.3 MB. https://polyhaven.com/a/white_sandstone_bricks_03
- **Poly Haven `large_sandstone_blocks_01`**: rough-faced, weathered large blocks, good for Herodian masonry and the city walls. Covers 3 × 3 m. 1K ≈ 1.7 MB, 2K ≈ 6.8 MB.
- **Poly Haven `sandstone_blocks_08`**: clean, large, smooth-dressed blocks.

**Rough-dressed rubble or wall stone:**
- **Poly Haven `yellow_stone_wall`**: warm uncoursed rubble. Covers 2 × 2 m. 1K ≈ 2.7 MB, 2K ≈ 11.2 MB.
- **Poly Haven `castle_wall_varriation`**: darker and mossier; use it heavily tinted, for the Crusader era. 1K ≈ 1.8 MB, 2K ≈ 6.7 MB.

**Limestone slabs (paving and the Haram platform), not walls.** The ambientCG `Tiles139/142/143/144` sets are tagged limestone and sandstone, but they are stacked square grids, so on a wall they would look like floor tile.
- **`Tiles143`** (beige, stained) is the best of them: https://ambientcg.com/a/Tiles143. Zip is 1K ≈ 5.0 MB, 2K ≈ 16.6 MB; about 1.5 MB at 1K once trimmed to three maps.
- **`Tiles144`** is the golden variant.
- **`PavingStones150`** (beige, historic, arches, cobble) suits street paving.

**Old plaster or whitewash:**
- **Poly Haven `white_plaster_rough_01`**: 1 × 1 m, 1K ≈ 1.3 MB, 2K ≈ 5.4 MB.
- **Poly Haven `white_stucco`**: 1K ≈ 1.8 MB.
- **ambientCG `Plaster003`**: clean, rough, white.
- **Poly Haven `worn_plaster_wall`** is too dark and stained; skip it.

**Terracotta roof tiles** (few in the Old City; mostly Ottoman and later additions):
- **Poly Haven `clay_roof_tiles_02`**: 2.5 × 2.5 m, 1K ≈ 2.4 MB, 2K ≈ 8.8 MB.
- **ambientCG `RoofingTiles014B`** as a backup.

**Lead roofs (the grey domes, al-Aqsa):** no suitable CC0 set exists. ambientCG's `SheetMetal001–004` are all perforated sheet. Use plain material values instead: colour `#6f7378`, metalness 0.8, roughness 0.55. If you want grain, add ambientCG **`Metal050C`** (rough scratched aluminium) as a roughness map only. From 150 m away, plain values look right.

**Gold (Dome of the Rock):** plain material values plus the environment map: colour `#e2b04a`, metalness 1, roughness 0.25. A texture adds nothing at this distance. If you want one later, ambientCG **`Metal048C`** ("gold impure rough") or `Metal034` (smooth).

**Weathered marble:** ambientCG **`Marble004`** (beige-white) or Poly Haven **`marble_01`** (1K ≈ 0.46 MB).

**Blue-and-white glazed tile:** no CC0 asset matches Ottoman tilework. ambientCG `GlazedTerracotta002` is plain blue glaze. Better: draw your own `ornament/texture/ottoman-texture.svg` into a canvas at 512–1024 px and use it as a `CanvasTexture` with roughness 0.2. It costs nothing to download, matches your palette and is already yours.

### Sky images for lighting (Poly Haven, CC0, one location shot at several times of day)

The whole `qwantani_*` series comes from the same dry, high-altitude grassland with clear skies, so the lighting stays consistent from chapter to chapter.

| Asset | 1K .hdr | 2K .hdr | 1K .exr |
|---|---|---|---|
| `qwantani_noon` | 1.39 MB | 5.6 MB | 5.9 MB |
| `qwantani_mid_morning` | 1.45 MB | 5.9 MB | |
| `qwantani_late_afternoon` | 1.45 MB | 5.9 MB | |
| `qwantani_late_afternoon_puresky` (no ground) | 1.09 MB | 4.3 MB | |
| `qwantani_dawn` | 1.43 MB | | |
| `qwantani_dusk_2` | 1.54 MB | | |

Recommendations:
- **Use the 1K `.hdr` with `HDRLoader`.** PMREM lighting at this scale doesn't need 2K, and EXR is 4× larger for nothing here.
- **Use it only as `scene.environment`.** Keep your plain haze background, which matches your fog.
- **One noon map is enough.** Turn it with `scene.environmentRotation` and dim it with `scene.environmentIntensity` per chapter, so the reflected sun on the gold dome points the same way as your lerped sun. For two maps, cross-fade `environmentIntensity` between noon and `qwantani_dusk_2`; don't re-run PMREM while scrolling.
- **Lower or remove the HemisphereLight** once the environment is set, or the fill light counts twice.

## 3. Techniques

**a. Materials and output.**
- `MeshStandardMaterial` everywhere. You don't need `MeshPhysicalMaterial`; at most use it for the tile, with clearcoat.
- Renderer settings:
  ```js
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  ```
  Colour textures get `colorSpace = SRGBColorSpace`; normal, roughness and AO maps stay linear.
- Neutral keeps your era colours most faithful. AgX looks the most filmic and handles a bright sun well, but desaturates. ACES shifts hues towards orange.
- **Safe to switch from Lambert.** I checked your `onBeforeCompile` patches: `common`, `begin_vertex`, `project_vertex`, `color_fragment` and `normal_fragment_maps` all exist in the Standard shader. Keep the rise patch on `customDepthMaterial`; the cascaded shadows render through it too.

**b. UVs on the merged extrusions: the simplest route is to keep them.**
- `ExtrudeGeometry`'s default UV generator already produces world-scale UVs. Your shape coordinates are in metres, so roofs get UV = (x, −z) in metres and walls get (x or z, height above base) in metres.
- So: delete `geo.deleteAttribute('uv')` at `city.js:143`, then set `tex.wrapS = wrapT = RepeatWrapping` and `tex.repeat.set(1/2, 1/2)` for a 2 m texture.
- Known flaws of this route:
  - Diagonal walls stretch by up to 1.41×.
  - Where the generator switches between using x and z, the texture visibly jumps.
  - UV values reach hundreds, which is fine on highp GPUs but can wobble on old GPUs that only have mediump.
  - **This would break the merge:** the boxes built at `city.js:212` (`BoxGeometry`) have 0–1 UVs per face, and `mergeGeometries` needs every piece to carry the same attributes. Rewrite their UVs in metres, or generate UVs for them the same way.
- Roofs and walls need different materials inside one merged mesh. Don't split it into geometry groups: about 2,100 buildings × 2 groups means thousands of draw calls. Branch in the fragment shader on `vNormal.y > 0.7` (roof texture versus wall texture) and keep one draw call per era.
- Better quality, slightly more shader work: planar mapping in the shader. Walls use `uv = vec2(dot(worldPos.xz, perp(normal.xz)), worldPos.y)`, roofs use `worldPos.xz`. That is one texture fetch per map, no stretch and no seams, which beats full triplanar's three fetches.
- For a full triplanar version, look at the vanilla build of three-custom-shader-material (§6).

**c. Breaking up repetition (the biggest texture win at this range).** In the fragment shader:
- Multiply albedo by `0.85 + 0.3 * hash(bid)`.
- Shift hue slightly between cream, honey and grey per building.
- Add low-frequency world noise (period about 40 m) for sun-bleaching and soot.
- Darken a band near the base with `smoothstep(ground, ground+3, worldY)` for grime and rising damp.

**d. Ambient occlusion.**
- **Baked into vertices (recommended for both phone and desktop).** At build time, give each vertex a darkening value from its height above base: walls fade to about 0.55 at the foot. Add a per-building value from how crowded its neighbours are, by counting footprints within ~8 m. Pass it as an `ao` attribute and multiply it into the indirect light. Runtime cost: zero.
- **N8AO (desktop only)** adds screen-space contact shading. Settings: `aoRadius` about 4–8 m, `setQualityMode('Low')`, `halfRes = true`. The README itself lists "Performance" mode for mobile, but on phones with an 80° field of view and DPR 2 it will still cost a lot. three's built-in `GTAOPass` is the zero-dependency alternative, though heavier.

**e. Shadows.**
- Use `SunLight` with the default PCF and `shadow.radius` about 2–3.
- Set `shadow.camera.far`, or the camera's far plane, to about 2,500 rather than your 6,000. Otherwise the cascades are spread too thin.
- On phones: one 1024 map, or no shadows plus baked AO. VSM gives softer edges, but bleeds light and needs blur passes; not worth it here.
- Use `renderer.shadowMap.autoUpdate = false` with `needsUpdate = true` only while the sun or the rise uniforms are changing. Shadows rendered during a scroll pause cost nothing.

**f. Atmosphere and distance haze.**
- Swap the linear `Fog` for height-aware exponential fog by patching `fog_fragment`: `density * exp(-(worldY - 700) / 120)`, so valleys hold haze and ridges stay clear.
- Tint the fog towards the sun colour when looking into the sun: `mix(hazeColor, sunColor, pow(max(dot(viewDir, sunDir), 0.), 8.))`.
- This "aerial perspective" is what makes a 1 km view read as photographed.
- The `Sky` addon (`three/addons/objects/Sky.js`) can supply the gradient behind the city if you want a visible sky, but you planned to keep a plain background.

**g. Repeated parts.**
- `InstancedMesh` for merlons along walls (thousands, one draw call), rooftop domes (half-sphere, about 64 triangles), window and door recesses (dark inset quads), and minarets.
- Turning roofs into small domes is the single most "Jerusalem" geometric cue. Most Old City roofs are clusters of small domes, and you can place them from the OSM footprint centres.
- `BatchedMesh` handles mixed shapes in one draw call.

**h. Level of detail and filtering.**
- Use `THREE.LOD`, or simply toggle instance groups by chapter, because the camera path is known in advance.
- Set `tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())`. It matters a lot for paving and walls at grazing angles and is nearly free.

**i. Texture formats.**
- On the GPU, a 1K RGBA8 texture with mipmaps takes about 5.6 MB. Six materials × three maps at 1K is about 100 MB, too much for phones. At 512 px it's about 25 MB.
- KTX2 via `three/addons/loaders/KTX2Loader.js` stays compressed on the GPU (about 4–8× smaller). Point the transcoder at `https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/libs/basis/` (wasm about 527 KB).
- For about 6 materials, **plain JPG/WebP is fine: 1K on desktop, 512 on phones.** Pack AO, roughness and metalness into one RGB image (Poly Haven's "arm" files already are). Switch to KTX2 only if memory becomes a problem on phones.

## 4. Examples to learn from (links checked)

- **Three.js Journey, "Realistic render"** (https://threejs-journey.com/lessons/realistic-render): environment map, tone mapping, sRGB output and shadow acne fixes. These are exactly the steps behind rows 1 and 5 of the table.
- **three.js `webgl_lights_sunlight`** (https://threejs.org/examples/webgl_lights_sunlight.html): the reference setup for `SunLight` cascades.
- **N8AO README** (https://github.com/N8python/n8ao): the AO quality modes and half-resolution settings.
- **Discover three.js tips** (https://discoverthreejs.com/tips-and-tricks/): performance rules (draw calls, merging, `powerPreference`).

What makes city renders read as real, consistently: correct tone mapping and IBL, ambient occlusion in every corner, colour variation per building, haze with distance, and small repeated detail on the skyline (domes, parapets). Material texture comes after all of those.

## 5. Phone budget (rules of thumb, not measured)

For mid-range Android and iPhones from the last ~4 years, at 30–60 fps:
- **Triangles:** under about 300–500k on screen.
- **Draw calls:** under about 100.
- **Texture memory:** under about 64–128 MB.
- **One shadow map**, or none.

Your 7 merged meshes plus terrain are well inside this.

On phones, switch off or reduce:
- DPR: cap it at 1.5. This matters more than anything else on this list.
- `antialias`: false at DPR 1.5 or above.
- N8AO and any other post-processing.
- Shadows: off, or one 1024 map that only updates while the sun moves.
- Textures: 512 px, and drop normal maps.
- Merlon instances beyond about 800 m.

Detect with `matchMedia('(pointer: coarse)')`, which your code already uses, plus a short timing test of the first few frames.

## 6. Libraries loadable from a CDN (checked on npm and jsDelivr)

- **postprocessing 6.39.6.** Its peer range is `three >=0.168 <0.188`, so r187 is OK; r188 or later will be outside it. It is pure ESM importing only `"three"`. Import map entry: `"postprocessing": "https://cdn.jsdelivr.net/npm/postprocessing@6.39.6/build/index.js"`.
- **n8ao 2.1.0** (published 2026-11-15; peers three ≥0.137, postprocessing ≥6.30). Its file `https://cdn.jsdelivr.net/npm/n8ao@2.1.0/dist/N8AO.js` imports both `"postprocessing"` **and** `"three/examples/jsm/postprocessing/Pass.js"`. So the import map **must** have:
  - a `postprocessing` entry, even if you only use `N8AOPass`, and
  - `"three/examples/jsm/": "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"` alongside `three/addons/`.

  Without both, the module fails to load.
- **three-custom-shader-material 6.4.0** (peers three ≥0.159). Its vanilla build, `https://cdn.jsdelivr.net/npm/three-custom-shader-material@6.4.0/vanilla/three-custom-shader-material.es.js`, imports only `"three"`, so it works through the import map. Your hand-written `onBeforeCompile` already covers what it offers, so it's optional.
- **Avoid:**
  - `realism-effects` 1.1.2: last published May 2023, incompatible with recent three.
  - `@takram/three-atmosphere` and `three-clouds`: they need React and react-three-fiber.
  - `three-csm` 4.2.1 (2023): the built-in `SunLight` replaces it.

## Recommended stack, in build order

1. Neutral tone mapping and sRGB output.
2. Switch to `MeshStandardMaterial`.
3. `qwantani_noon` 1K `.hdr` → PMREM → `scene.environment`, turned per chapter; lower the hemisphere fill.
4. Variation per building from `bid`, plus noise and a grime band.
5. Baked vertex AO.
6. Height and sun-tinted fog.
7. `SunLight` cascades on desktop.
8. Instanced roof domes and merlons.
9. Textures with world-scale UVs (keep the `uv` attribute, fix the boxes): `white_sandstone_bricks_03` (walls), `large_sandstone_blocks_01` (city walls and Herodian), `Tiles143` (Haram platform), `white_plaster_rough_01` (plaster), plain-value gold and lead, and a canvas texture from your Ottoman SVG.
10. N8AO at half resolution on desktop only.

Retune the per-chapter sun colours after step 1.

---

Not checked: no step was prototyped or rendered, and the phone figures are rules of thumb. The ambientCG ashlar options are weak, so for walls the Poly Haven picks win.

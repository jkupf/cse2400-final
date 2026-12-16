# Palimpsest

A 3D journey through the Old City of Jerusalem, era by era, in which both the city and the website around it are rewritten layer by layer.

CSE 2004 Web Development, final project.

## Proposal (as submitted 11/24)

For my final project I'm building Palimpsest, a scrolling story through the Old City of Jerusalem in which the website itself gets rewritten era by era, with Herodian stone, Byzantine mosaic, Early Islamic, Crusader, Mamluk and Ottoman ornament layering onto the page as the reader moves through time. Every border and motif will be traced from a real artifact pulled live from the collection APIs of the Metropolitan Museum, the Art Institute of Chicago, the Cleveland Museum of Art and the Victoria and Albert Museum, so clicking an ornament opens the object it came from and explains what that era left on the city. The story ends on an interactive isometric map of the Old City where visitors can toggle eras on and off, explore individual buildings, and see how each period built on the one before it.

The plan below keeps every part of that proposal. What changed on 2026-12-02: the story and the map now happen inside one real-time 3D model of the Old City.

## The concept

Palimpsest is a guided flight through Jerusalem's Old City across six eras. One 3D model of the city stays on screen for the whole experience. Scrolling moves the camera along a route from landmark to landmark and forward through time. In each era's chapter, that era's buildings rise out of the ground in its own stone and colour, and its caption heading is set in that era's letterforms. Earlier eras stay standing, so nothing is erased. By the last chapter the whole layered city is there. The camera then tilts up into an isometric view, and that view is the map: the visitor takes control, flies freely, and turns eras on and off.

The ornaments are not invented. Each border, frame and motif is drawn after a photographed artefact or building of its era (credited on the about page). Beside them, each era hangs real objects from the Met, Art Institute of Chicago, Cleveland Museum of Art and V&A collections, fetched live; clicking one shows that object and links to its museum record. The city is not invented either. The street grid and building footprints are Jerusalem's own, from OpenStreetMap, set on the real terrain.

A visitor should leave knowing three things:

- The city they see today is built in layers, and most buildings reuse earlier ones.
- Each era had a recognizable visual language they can now spot.
- The ornaments came from real artifacts they can look up.

## The eras

Dates are approximate and need checking against a real source before they go on the site.

| Era | Roughly | Landmark to anchor it | Layer it adds to the page | What rises in the 3D city |
| --- | --- | --- | --- | --- |
| Herodian | 37 BCE to 70 CE | Western Wall's drafted-margin stones | Ashlar block texture, carved stone type, limestone palette | The Temple Mount platform, the Temple and its porticoes, Robinson's and Wilson's arches |
| Byzantine | 4th to 7th c. | Church of the Holy Sepulchre, Madaba map | Tessera mosaic borders, gold and lapis accents | The Holy Sepulchre rotunda and basilica, the Nea Church, the Cardo |
| Early Islamic | 7th to 11th c. | Dome of the Rock | Octagonal frames, vine-scroll ornament, Kufic-inspired headings | The Dome of the Rock, the Dome of the Chain, al-Aqsa |
| Crusader | 1099 to 1187 | Rebuilt Holy Sepulchre facade | Heraldic red | The rebuilt Holy Sepulchre, St Anne's Church, the cross on the Templum Domini |
| Mamluk | 13th to 16th c. | Market and madrasa facades | Ablaq striped stone bands, muqarnas corner pieces | The madrasas along the Haram's western side, the Sabil of Qaitbay, the Cotton Merchants' Gate |
| Ottoman | 1517 to 1917 | Suleiman's city walls and gates | Iznik-style tile panels, crenellated top border | Suleiman's walls and gates, the Dome of the Rock's exterior tiles, the later city fabric |

The Armenian ceramic tradition (from 1919) could be a short coda on the map rather than a full chapter. The story should give each community's history equal care and stick to architecture and craft, since Jerusalem's history is contested.

## The experience, scroll by scroll

1. **Opening.** A full-screen hero: Raimond Klavins' photograph of the Dome of the Rock over the Old City today (Unsplash License, credited on it and in About), with the title and one line on what a palimpsest is (changed 2026-12-08: it was a bare limestone page with the scene in a framed inset that grew to full screen, which read as bland). Scrolling it away uncovers the full-screen scene, and the camera pulls back from the Western Wall to the whole Temple Mount and the empty hills around it. The page is now inside the city. Built: the opening looks at Herod's drafted-ashlar Western Wall from the street about 65 m out, with Wilson's Arch and the Temple above it (`herodian-walls.js`), lit from the west (changed 2026-12-03: it first framed the Western Stone close up, but the master course read as flat boxes stuck on the wall, so it is gone and the camera starts farther out), and the Herodian layer stands from the top of the page as the base the later eras rise on. The scene stays hidden until that module has loaded (4 s at most), then fades in.
2. **Era chapters (six).** The camera flies to the era's landmark along the route. As it arrives, that era's buildings rise out of the ground, and earlier eras recede toward a shared limestone tone but stay. A caption card holds the chapter text; the era timeline shows its progress. The era's museum objects hang near the landmark as framed images (a strip of up to five over open ground beside it, from each stop's `card` point), and clicking one opens its fragment card. The sun moves across the chapters: low rose light for Herodian (from the south-west rather than the east, so the Western Wall the caption names is lit), high noon for the middle eras, long gold evening for Ottoman.
3. **The strata.** After the Ottoman chapter, the camera rises over the Temple Mount / Haram al-Sharif and the Holy Sepulchre, and the city splits vertically into its era layers: the Herodian platform and Temple at the bottom, then Constantine's church and the Cardo, the Dome of the Rock, the Crusader Holy Sepulchre and St Anne, the Mamluk portals and minarets, and the Ottoman walls and churches on top. The buildings later lost come back in their own layers. Each layer is labelled beside it, with no caption card over the scene. Scrolling on into the map settles them back into one place as the camera tilts. This is the palimpsest made literal.
4. **The map.** The camera tilts up into an isometric view of the whole Old City as it stands today, with every era in place: as the tilt ends the modern city rises round the walls, the ground is paved, every era turns to Jerusalem stone and each landmark takes its present state (`docs/research/today.md`). The visitor takes over. They pan and zoom, hover a building for a tooltip, click it for a detail panel, and toggle eras on and off to see what each one added.
5. **Fragments page.** Every artifact the ornaments came from, with links back to the museum records. This is where the API results are most visible.
6. **About page.** Sources (museum APIs, OpenStreetMap, terrain data, image credits from `inspiration/notes.md`), and a short note on process.

## The look

**Stylized, not photographic.** The city is drawn like the 1871 Ordnance Survey drawings already in `inspiration/`: warm limestone clay with fine survey lines on every edge. Each era's buildings carry its own stone, plaster and tile colour from `ornament/palette.css`. Buildings an era hasn't built yet can show as faint outlines that fill in with stone when their era arrives. The realism comes from the real terrain, the real street grid, the raking sun, soft shadows and haze toward the horizon, and a camera that moves with weight.

**What to avoid.** Dark backgrounds, neon glow and particle effects. They fight the limestone and ornament.

## Design references and what each one gives

Five Dribbble shots, studied 2026-12-02. Their mechanics are borrowed, not their looks.

| Reference | What happens on scroll | What it becomes here |
| --- | --- | --- |
| [KNOB keyboard](https://dribbble.com/shots/27857326-3D-Product-Website-for-KNOB-Keyboard-Three-js-Scroll-Animation) | The keyboard flies in, splits into seven labelled layers ("layer by layer"), and closes back up. Three.js, GSAP, post-processing. | The strata moment. |
| [3D Map scroll](https://dribbble.com/shots/27792340-3D-Map-UX-UI-Scroll-Experience) | A card under the hero text grows into a full-screen 3D city. A line draws itself along the streets between numbered stops, with a progress pill ("Route 01 02 03"). It ends on a pull-back to the whole route. | The opening card, the route between eras, the timeline rail as a 01–06 pill, and the pull-back into the map. |
| [Interactive 3D on Scroll](https://dribbble.com/shots/26251661-Interactive-3D-on-Scroll) | The device is shown as a blueprint line drawing, the camera orbits and annotates it, and only later is it fully rendered. | The survey-line render style, and annotations pinned to buildings. |
| [Noomo showcase](https://dribbble.com/shots/27574491-Noomo-Showcase-Immersive-3D-scroll) | The camera drifts past floating shards, each holding an image that grows as the camera nears. | Museum objects hanging in the scene near their landmarks. |
| [Diamond reveal](https://dribbble.com/shots/27693953-3d-Diamond-Reveal-Hero-Three-js-WebGL-Scroll-Animation) | Sand, wind, a lightning flash, and particles fusing into glass, with a numbered chapter nav and a caption card. | The caption card with a progress bar. At most a thin dust haze between eras. |

## How it's built

Plain HTML, CSS and JS. Libraries load from a CDN through an import map, so there's no build step and the site deploys to GitHub Pages as plain files.

| Library | Version (2026-12-02) | Role |
| --- | --- | --- |
| [three.js](https://github.com/mrdoob/three.js) | 0.187.0 | The 3D scene. |
| [GSAP](https://github.com/greensock/GSAP) + ScrollTrigger | 3.15.1 | Ties scroll position to animation. Free, every plugin included. |
| [Lenis](https://github.com/darkroomengineering/lenis) | 1.3.30 | Smooth inertial scrolling, the glide all five references have. |

### Core patterns

**Camera on a route.** Taken from three.js [`webgl_geometry_extrude_splines.html`](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_geometry_extrude_splines.html). A `CatmullRomCurve3` runs through the landmark positions, and a second curve runs through what the camera looks at. Scroll drives a 0-to-1 value `t`:

```js
const path = new THREE.CatmullRomCurve3(cameraPoints);
const look = new THREE.CatmullRomCurve3(lookTargets);
const tour = { t: 0 };
gsap.to(tour, { t: 1, ease: 'none',
  scrollTrigger: { trigger: '#story', start: 'top top', end: 'bottom bottom', scrub: 1 } });
renderer.setAnimationLoop(() => {
  camera.position.copy(path.getPointAt(tour.t));
  camera.lookAt(look.getPointAt(tour.t));
  renderer.render(scene, camera);
});
```

`scrub: 1` gives a one-second catch-up, so the camera feels heavy rather than glued to the scroll wheel.

**An era rising.** Each era is a `THREE.Group`. Its buildings grow by tweening the shared shader uniform `userData.rise.value` from 0 to 1, each building from its own base (not `scale.y`, which would squash them toward one plane). Earlier eras tween toward the shared limestone colour.

**The strata.** A scrubbed timeline from the 200vh chapter's top at the centre to the end of the map's tilt drives three values, and `story.js` applies them each frame: `split` lifts era group i to `i × GAP × split`, `sink` lowers the later city, and `lost` (from the gap) brings the lost buildings back. A box of four shared clipping planes (`material.clippingPlanes`, `renderer.localClippingEnabled`) cuts every layer to the same block of the city:

```js
const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#strata', start: 'top center', endTrigger: '#map', end: 'bottom bottom', scrub: 1 } })
  .fromTo(strata, { split: 0 }, { split: 1, duration: 0.27 }, 0.06)
  .fromTo(strata, { split: 1 }, { split: 0, duration: 0.25 }, 0.52);
```

**Labels and cards.** These are plain HTML placed over the canvas with `vector.project(camera)`. That keeps them sharp, clickable and keyboard-reachable.

**Survey lines.** `new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), lineMaterial)` over each mesh. The heavier `OutlinePass` from [`webgl_postprocessing_outline.html`](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_postprocessing_outline.html) is used only for the hover highlight on the map.

**The map is the same scene.** An `OrthographicCamera` at the isometric angle with `MapControls` for pan and zoom. Era toggles set `group.visible`. Hover uses a `Raycaster`.

**Light as time.** One `DirectionalLight` sun moves across the chapters. `scene.fog` adds depth toward the horizon.

**Performance.** Each era's buildings merge into one geometry (`BufferGeometryUtils.mergeGeometries`), so 2,125 buildings cost a handful of draw calls. The pixel ratio is capped at 2. Phones get no shadows and no post-processing.

## APIs and data

All free. An API that needs a key is fine as long as the key is a public, read-only one, since it will be visible in the site's JavaScript.

| API | What it gives the site | How it's used |
| --- | --- | --- |
| [Met Museum Collection API](https://metmuseum.github.io/) | Object records with images, dates, culture, medium | Each era has a hand-picked list of object IDs. The page fetches each record live for the fragment cards and the images hanging in the scene. |
| [Art Institute of Chicago API](https://api.artic.edu/docs/) | Artwork records plus IIIF images | The Herodian coins and one Byzantine glass piece. IIIF region crops return 403, so show the traced detail by cropping the full image in CSS. |
| [Cleveland Museum of Art Open Access API](https://openaccess-api.clevelandart.org/) | CC0 artwork records and images, no key | Byzantine and Crusader objects the Met and AIC lack, including the reliquary cross made in Crusader Jerusalem. |
| [V&A Collections API](https://developers.vam.ac.uk/) | Object records with IIIF images, no key | Mamluk and Ottoman pieces from Jerusalem and Palestine. Images are licensed for non-commercial use, not public domain, so credit the V&A on each card. |
| [OpenStreetMap Overpass API](https://overpass-api.de/) | Building footprints with names | The Old City's 2,125 buildings, extruded into the 3D city. Fetched once and shipped as `data/oldcity.geojson`, because Overpass is slow and rate-limited. Credit "© OpenStreetMap contributors" (ODbL) on the About page. |
| [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Terrarium) | Ground elevation as PNG tiles, no key | The real slopes of the Temple Mount, Kidron Valley and Mount Zion under the city. Stitched once into a heightmap. |
| [iTunes Search API](https://performance-partners.apple.com/search-api) | 30-second music previews | A quiet ambient background layer: one preview per era (`data/sound.json`: lyre, Byzantine kratima, oud, a troubadour estampida, qanun, ney and kemençe; plus Naomi Shemer's Jerusalem of Gold on solo piano for the city today, once the modern city rises), on by default (starting on the reader's first click, tap or key press, since browsers block sound before one) with a sound toggle. Every pick is instrumental, so no community gets a voice the others lack. |

The museum objects are picked by hand rather than letting a search fill the page. The curation is the originality, and it avoids search results that are broken or off-topic.

Tested from the live GitHub Pages site (2026-11-30): the Met, AIC and iTunes APIs allow browser requests (CORS `*`), so no JSONP is needed, and iTunes previews play in an `<audio>` element. The Met retired its old `/v1/search`; use `/v1.1/search?q=…&hasImages=true&limit=…` (paginated). Object records still come from `/v1/objects/{id}`. Every object chosen must have `isPublicDomain: true` and a `primaryImageSmall`.

Tested the 29 chosen objects against all four museum APIs (2026-12-02): every record loads with a CORS header, the right license (Met and AIC public domain, Cleveland CC0, V&A non-commercial) and a working image. One catch: Cleveland's Cloudflare cache ignores the Origin header, so a plain `/api/artworks/{id}` can come back from cache without `Access-Control-Allow-Origin` and the browser blocks it. A fixed site-specific query (`?src=palimpsest`) is not enough: one request to it without Origin (a curl, a link checker) poisons that URL too, which happened during Phase 3. So each page load asks for its own URL, `/api/artworks/{id}?src=palimpsest-<load id>`, which always misses the cache and gets the header. V&A records come from `https://api.vam.ac.uk/v2/museumobject/{id}` and images from the IIIF base in `meta.images._iiif_image`.

Seen on the live site (2026-12-03): AIC's Cloudflare at times refuses real browsers with no CORS header, and every Herodian card went missing. `fragments.js` now asks the live API first and falls back to a snapshot of the 7 AIC records (`data/aic.json`), and takes their CC0 images from `assets/aic/`, both written by `data/build/fetch-aic.py`.

Tested Overpass and the terrain tiles (2026-12-02): both return `Access-Control-Allow-Origin: *`. The Overpass query `way["building"](31.7737,35.2255,31.7820,35.2370)` returns 2,125 buildings, and the landmarks are named (Dome of the Rock, Dome of the Chain, St Anne Church, Hurva Synagogue, Saint James Cathedral and others). Overpass refuses requests without a User-Agent (HTTP 406); browsers send one, scripts must add it.

Not used: Google Photorealistic 3D Tiles. They would stream real photogrammetry of Jerusalem through [3DTilesRendererJS](https://github.com/NASA-AMMOS/3DTilesRendererJS), but they need a billed key, they show only today's city, which undercuts the eras, and they edge toward an embedded widget, which the rubric says doesn't count.

### 3D asset credits (for the About page)

All CC0; shipped in `assets/`.
- Sky image: [Qwantani (Noon)](https://polyhaven.com/a/qwantani_noon) by Greg Zaal and Jarod Guest, Poly Haven, CC0 (`assets/hdri/qwantani_noon_1k.hdr`).
- Building walls: [White Sandstone Bricks 03](https://polyhaven.com/a/white_sandstone_bricks_03) by Rob Tuytel, Poly Haven, CC0 (`assets/tex/bricks_*`).
- City walls and Herodian masonry: [Large Sandstone Blocks 01](https://polyhaven.com/a/large_sandstone_blocks_01) by Rob Tuytel, Poly Haven, CC0 (`assets/tex/blocks_*`).
- Roofs and paving: [Tiles 143](https://ambientcg.com/a/Tiles143), ambientCG, CC0 (`assets/tex/tiles_*`).
- Terrain soil: [Gravelly Sand](https://polyhaven.com/a/gravelly_sand) by Dario Barresi, Poly Haven, CC0 (`assets/tex/ground_*`; colour and normal only).
- Terrain outcrops: [Dry Riverbed Rock](https://polyhaven.com/a/dry_riverbed_rock) by Amal Kumar, Poly Haven, CC0 (`assets/tex/rock_*`; colour and normal only).
- Sky: three.js's `Sky` addon (Preetham daylight model, with its clouds), no image.
- Plaster: [White Plaster Rough 01](https://polyhaven.com/a/white_plaster_rough_01) by Rob Tuytel, Poly Haven, CC0 (`assets/tex/plaster_*`; normal and AO/rough only).

## Chosen objects

Picked on 2026-12-02. Every one was made in or excavated in present-day Israel or the Palestinian territories, per the museum record.

| Era | Object | Source |
| --- | --- | --- |
| Herodian | Coin with a parasol, Herod Agrippa I, 42–43 | AIC 20292 |
| Herodian | Coin with an olive wreath, Pontius Pilate, 30–31 | AIC 10339 |
| Herodian | Coin with a palm branch, Valerius Gratus, 24–25 | AIC 10342 |
| Herodian | Coin with a stalk of grain, 9–10 | AIC 10322 |
| Herodian | Coin with shields and spears, Antonius Felix, 54 | AIC 10352 |
| Herodian | Coin with a seven-branched palm tree, 134–135 (Bar Kokhba revolt, later than this era) | AIC 10317 |
| Byzantine | Glass hexagonal jug with Jewish symbols, late 6th–early 7th c. | Met 239725 |
| Byzantine | Glass hexagonal jug, 6th–early 7th c. | Met 256729 |
| Byzantine | Wooden mold for eulogia (blessing) bread, 600s–900s | CMA 128158 |
| Byzantine | Glass stemmed cup, 4th–5th c. | Met 252998 |
| Byzantine | Glass amphoriskos, 3rd–5th c. | AIC 67475 |
| Early Islamic | Reed mat, Tiberias, first half 10th c. | Met 449682 |
| Early Islamic | Molded earthenware lamp, Samaria, 7th–8th c. | Met 451657 |
| Early Islamic | Carved bone head of a figure, Sbaita, 7th–8th c. | Met 449180 |
| Early Islamic | Ivory chess piece, Sbaita, 9th–11th c. | Met 449181 |
| Crusader | Gold double-arm reliquary cross, Latin Kingdom of Jerusalem, c. 1100–1200 | CMA 151367 |
| Crusader | Lead pilgrim's flask, c. 1099–1200 | CMA 160978 |
| Crusader | Reliquary of the True Cross (cross made in the Latin Kingdom), c. 1214 | CMA 130314 |
| Crusader | Glazed lamp from near Acre, ca. 1220–71 | Met 26460 |
| Crusader | Catapult projectile from Montfort Castle, ca. 1250 | Met 651123 |
| Mamluk | Glass bracelet, Egypt or Palestine, 14th–16th c. | Met 446029 |
| Mamluk | Jug, Palestine, 1250–1300 | V&A O114623 |
| Mamluk | Painted earthenware fragment, Palestine or Syria, 13th c. | V&A O337508 |
| Mamluk | Painted earthenware bowl fragment, Palestine or Syria, 13th c. | V&A O337501 |
| Ottoman | Cuerda seca tile panel fragment, Jerusalem, ca. 1550 | V&A O97939 |
| Ottoman | Embroidered Sabbath cover with the Temple and Western Wall, early 19th c. | V&A O172706 |
| Ottoman | Silver-gilt ring with a Hebrew inscription, Jerusalem, 1870–73 | V&A O75567 |
| Ottoman | Embroidered dress, Palestine, 19th c. | Met 126645 |
| Ottoman | Embroidered headscarf, Palestine, 19th c. | Met 86251 |

## Interactions

Every one of these is something the visitor does and the page answers.

| Interaction | Where | Why it's more than decoration |
| --- | --- | --- |
| Scroll flies the camera through the city and forward through time | The story | The core experience: the visitor moves through Jerusalem and its eras |
| Each era's buildings rise as its chapter arrives | Era chapters | Shows the city being built in layers, with nothing erased |
| Each caption heading takes its era's letterforms | Era chapters | The page's own design changes with the story |
| The strata split apart and settle back | After the last era | The palimpsest made literal on one site |
| Click an ornament or a hanging object to open its source artifact | Everywhere | Ties the visual design to the API data |
| Timeline pill (01–06) that tracks progress and jumps to an era | Over the story | Navigation that shows the layering |
| Pan and zoom the isometric city | Map | Free exploration after the guided story |
| Era toggles | Map | Visitors peel layers off and see what each era added |
| Hover a building for a tooltip, click for a detail panel | Map | Every building is a real one with its era and history |
| Sound toggle with per-era ambience | Header | Optional, on by default from the first gesture |

## Assets to create or collect

| Asset | How it's made |
| --- | --- |
| `data/oldcity.geojson` | One Overpass query, saved. |
| Terrain heightmap | Terrarium tiles at zoom 15 covering the Old City and its valleys, stitched into one image. |
| **Landmark–era table** | Hand-curated: OSM building id → era it was built in, with a one-line note and a source. About 25 to 40 rows. Every other building stays neutral "later city" massing. This is curation, like the object list, and it's where the history has to be right. |
| **Lost buildings** | Buildings not standing today, so not in OSM: the Herodian Temple and its porticoes, Robinson's Arch whole, the Byzantine Nea Church and Holy Sepulchre rotunda, the Crusader Templum Domini cross. Built from primitives and traced from reconstructions such as the Holyland Model (`inspiration/herodian/vignette-1.jpg`) and the vignette images for each era. |
| **Landmark models** | Detailed versions of the anchor buildings: the Dome of the Rock (octagon, drum, dome), the Holy Sepulchre, St Anne's, the Damascus Gate, the Sabil of Qaitbay. Built from primitives in code or modelled in Blender and exported as glTF. |
| The opening ashlar block | One Herodian stone with drafted margin and boss, the most detailed model on the site, since the camera starts close on it. |
| Era materials | Colours from `ornament/palette.css`. Stone, plaster and tile surfaces from CC0 libraries ([ambientCG](https://ambientcg.com), [Poly Haven](https://polyhaven.com)), because the `inspiration/` photos are reference only and mostly CC BY-SA. |
| Era ornament as textures | The SVG borders already drawn for the page frame, reused on the 3D models where they belong (Iznik tile bands on the Dome of the Rock, ablaq courses on Mamluk facades). |
| Sky and light per era | Sun position, colour and fog for each chapter. |
| The camera route | Camera and look-at positions for each stop, tuned by eye and logged from `OrbitControls`. |
| Still frames per chapter | Rendered from the finished scene, used for the reduced-motion and no-WebGL fallback, and for social preview images. |

## Must-haves that are easy to forget

- **Fallback.** With `prefers-reduced-motion` or no WebGL, show each chapter's still frame with plain scroll. Same text, same cards, same links.
- **Keyboard.** Era jumps, fragment cards, building details and map toggles are real HTML buttons over the canvas.
- **Phones.** Test on a real phone throughout, not at the end.
- **Loading.** A loader built around an era ornament while the city and models load, the way the KNOB site uses its own dial.
- **Basics.** Title, meta description, valid HTML.

## Build order

Work happens in sprints. Each phase ends at a gate that should be true on the live site before moving on.

1. **Foundation** (done). Repo and placeholder on GitHub Pages, eras and objects chosen, the museum, iTunes, Overpass and terrain calls tested, ornament borders drafted.
2. **The city** (done 2026-12-02; gate passed on the live site and on a real phone). Terrain and OSM footprints as clay massing with survey lines, a sun, fog, and the camera on a scroll-scrubbed route. Then the landmark–era table, and buildings grouped by era.
   *Gate: the live site flies through the real Old City on scroll, smoothly on a phone.*
   Built: OSM and terrain snapshot, landmark–era table (29 rows), HTML-first story skeleton (the old demo is now `ornament/index.html`), the clay city in seven merged groups (18–22 draw calls, about 175k triangles, first frame about 1.8 s live), and the scroll-scrubbed camera route with one stop per chapter. Coordinates: metres around the Dome of the Rock, +x east, +z south, y = real elevation (see `js/geo.js`). Decided: Robinson's Arch and the Cardo are modelled by hand in Phase 4; the Nea Church is shown at full reconstructed height (an estimate; modelled by hand in Phase 4); the Golden Gate is filed as Byzantine (date debated) and the Tower of David as Mamluk.
   Carried forward: the city gates OSM lacks or has only as points (Zion, Herod's, Jaffa, Dung) are hand-placed in Phase 4. The Herodian and Byzantine stops only stand out by colour until their landmarks are modelled. Next is Phase 3, starting with the buildings rising by tweening each group's `userData.rise.value`.
3. **The story.** The opening card, the six era chapters with buildings rising, the caption cards, the timeline pill, the light changing with time, and the museum objects in the scene feeding the fragment cards.
   *Gate: the whole story scrolls end to end on the live site.*
   Built (2026-12-02; gate passed on the live site in Playwright, where all 29 museum calls succeed and a continuous scroll runs end to end with no console errors; a real-phone check is still to do): `data/objects.json` and `js/fragments.js` fetch the 29 objects with `Promise.allSettled` (a failed object drops only its card) into one `<ul class="fragments">` per chapter, whose buttons open one native `<dialog>`. It runs before and outside the 3D boot, so a museum failure never drops the page to `no-3d`, and a forced CDN failure still shows every card. `js/story.js` holds the choreography: each era's `rise.value` scrubs from its chapter's `top 70%` to `top top`, landing as the camera does, and `later` rises with Ottoman. One `setActive` per chapter toggle recedes earlier eras to the `later` limestone, locks the era's ornament frame on, and sets `html[data-era]` and the pill's `aria-current`, all reversible on scroll-up. The frame is `96px + round(down, …, 192px)` per axis, centred, and drawn at double size and half scale on phones (`--k`), so the tile is never rescaled. The fallback shows each era's border as a 48px band. Caption cards are sticky inside the frame; the chapter's scroll fills the era timeline's rule from its stop to the next. The era timeline along the bottom is six plain anchors, each labelled with its era and dates, on a rule filled up to the active era. It takes on the active era's palette, heading lettering and border band from `html[data-era]`, and on phones shows only the active label. In 3D one click handler calls `lenis.scrollTo`, because Lenis's `anchors` option doesn't `preventDefault` and the browser's own jump would fight it. The light is lerped between per-stop `sun` entries in `route.js`, as a day passing: violet pre-dawn, rose sunrise in the east, white noon, amber afternoon and orange sunset in the west. Each entry sets the sun (at a fixed 1200 m from its target, so the shadow camera stays valid), a low hemisphere fill and a pale haze for the fog and sky. The opening clips `#scene` from a card to full screen with `gsap.matchMedia`. In 3D each chapter's object list is `position: fixed` and projected to its landmark every frame, scaled by the stop distance over the camera distance, with `visibility: hidden` when inactive so Tab skips it.
   Decided: the hanging objects move as one list per chapter (CSS flex-wrap fans them out), not one projection per button. On phones they are thumbnails only, with the title kept as the button's accessible name. The midday sun is softer (2.0) than dawn and evening, because a strong noon washes out the pale stone.
   Carried forward: AIC's Cloudflare serves Playwright a 403 challenge from localhost only (the live origin gets through), so local tests proxy AIC through Playwright's own request client. On desktop the opening card shows the right half of the camera's view, so the Phase 4 ashlar block should be framed for it. The route line along the streets (the `city.js` comment) is not drawn yet.

   Changed after the gate (2026-12-02): the per-era ornament frame around the scene is gone, because it covered the view; the ornament now shows in 3D only through the era headings, and the no-3d fallback keeps its per-chapter border bands. The caption cards sit sticky 1.5rem from the top, and the pill 1.5rem from the bottom. Only the active chapter's caption shows: `setActive` marks the chapter `.active`, and the old caption fades out before the new one fades in (opacity only, so screen readers still read every chapter; the hiding waits for `html.story`, so text never vanishes before the 3D boots). An era's group isn't drawn while its `rise` is 0, so no flattened buildings lie on the terrain before they rise. The terrain is no longer flat clay but a procedural shader in `city.js` (terra rossa, dry grass, limestone outcrops by slope, scrub, and dry-stone terraces with a derivative bump): it departs from the clay look on purpose so the bare hills read as real ground before the city rises. Changed 2026-12-03: the terraces are gone (they read as contour lines from above), the small-scale noise that minified into a blocky grid is gone, and the close-up grain is now a CC0 photo texture (`assets/tex/ground_*`, colour and normal), loaded with the stone set and faded out with distance. Changed again 2026-12-03, from research on the Judean hills (shallow terra rossa over hard limestone and dolomite, bare rock breaking through as bedded nari ledges, batha scrub on dry grass; reference: the Library of Congress's Matson collection air views of the hill country, e.g. matpc.22169, no known restrictions): no CC0 texture shot in the Judean hills was found, so the soil is Poly Haven's Gravelly Sand and the outcrops its Dry Riverbed Rock, each sampled through Inigo Quilez's texture-repetition technique 3 so neither repeat shows. Outcrops have hard edges that break along the rock texture's cracks, and the limestone is cream, not grey (grey read violet under the dawn fill). The flat paper background is replaced by three's Preetham `Sky` with sparse clouds in dusty air, fading into the fog's colour below about 12° so the horizon has no seam; each stop's `sun.elev` sets the sky's own sun height (the lights' suns sit higher than a real dawn or sunset, which would otherwise give a mid-morning sky). Then greenery (`js/flora.js`): the hills round Jerusalem are not bare, so olive groves in orchard rows, scattered evergreen oak, carob and terebinth, and garrigue scrub (desktop only) stand outside the walls, thicker on north-facing slopes, which hold their moisture. The terrain's grass and scrub green on those slopes too. The planted Aleppo pine forests are left out as 20th century. On phones the strata split now peaks at 99 draw calls.
4. **The landmarks.** The lost buildings and the detailed landmark models, era materials and ornament textures, then the strata moment.
   *Gate: every era has its landmark, and the strata split and settle.*
   Built locally (2026-12-03): every era has its landmarks, and the strata splits and settles. Locally (Playwright, 1440×900 and 390×844) every stop and every strata frame stays under 100 draw calls and 500k triangles on the phone (worst: 98 calls at the strata hold, 435k triangles at Ottoman). The gate still has to be confirmed on the live site, with a real phone's frame time and the opening hold on a slow device. Done: the rendering foundation, the background city fabric, and the walls and gates (`js/walls.js`). Walls and gates decisions: the OSM wall ways are chained into one circuit that also runs along the Haram's south and east sides, with the 1898 breach at Jaffa Gate as its only break. Towers are the outward jogs OSM traces in the wall line, raised solid, plus box towers every 100 m between them (40 in all; sources give 34–43). All eight gates are modelled, with Zion and Herod's placed by hand from Wikipedia coordinates. The Golden Gate stays Byzantine and open, and its 1541 blocking is a separate Ottoman piece, so it reads blocked from the Ottoman chapter. Merlon, tower and gate sizes the sources don't give are estimates, marked `[est.]` in the code.
   The Haram (2026-12-03): the Dome of the Rock, the Dome of the Chain, al-Aqsa, the eight arcades and the upper platform are modelled (`js/landmarks/`). The Dome of the Rock stands at the OSM building's true centre, about 13 m from the scene origin, with its octagon in the Haram's 9° skew. The upper platform is a 4 m slab drawn round the arcades, filed as Early Islamic (its date is not in the brief, so this is an estimate). The arcades rise in their own eras: four before the Mamluks (Abbasid, 951, 1021, possibly Umayyad) and four Mamluk (1321, 1325, 1376, 1472). Era states: before Suleiman, the Dome of the Rock's upper walls are glass mosaic over a marble dado. Crusader rule puts a cross on it in place of the crescent (from the plan; no research brief sources it yet). At Ottoman it takes Suleiman's tiles (1545–52), with the inscription band, and the blackened lead dome it kept until 1959. The present gilding (1959–64, regilded 1993–94) is outside the chapter's dates, and the gold already shows at three earlier stops. The Dome of the Chain's tiles (1561) show at Ottoman only. Al-Aqsa's Ayyubid north porch (1217–18) shows from Mamluk on. Gold and lead reflect their own warm sky, so the gold reads as gold with or without the sky image.
   The Temple Mount (2026-12-03): Herod's retaining walls in drafted-margin ashlar, the pilastered upper wall and porticoes, the Royal Stoa (after Peleg-Barkat), the Temple and its courts, Robinson's Arch with its stair, Wilson's Arch and causeway, the street with its shops and the fallen stones of 70 CE, the southern stair to the Double and Triple Gates, and the Antonia (`js/landmarks/`). The Temple is a reconstruction: it follows Leen Ritmeyer's placement over the Rock, one of several proposed (Kaufman and Jacobson place it differently), with sizes from the Mishnah's Middot and Josephus; its axis follows the platform's 9° skew rather than due east. Destroyed in 70 CE, and to sink at Byzantine: the Temple and courts, the porticoes and upper wall, the Royal Stoa, the Antonia and Robinson's Arch and stair. They stay: the retaining walls (their Herodian top 8 m shown only through the Herodian stop), Robinson's springer, Wilson's Arch, the street and the southern stair. The scene's court is the OSM platform's top (about 755 m, against Ritmeyer's 737.6 m), so heights are taken from it: Robinson's and Wilson's roadways meet the court, and the arches stand higher over today's ground than over the buried Herodian street. Figures the sources don't give are marked `[est.]` in the code.
   The Byzantine city (2026-12-03): Constantine's Holy Sepulchre, the Nea and the Cardo between them (`js/landmarks/`). The Holy Sepulchre runs east to west from its steps on the Cardo through the atrium, the five-aisled basilica (lead roof, apse west), the court with the rock of Golgotha, to the rotunda over the tomb (lead dome; the Madaba Map's gold is read as a map convention). It is a second, earlier state of the site, so the OSM Crusader church stays in its own era, and it sinks at Crusader (razed in 1009, rebuilt 1048). The Nea stands on its vaulted substructure over the fall to the south-east and sinks at Early Islamic: damaged in 614, it was described as ruined by an earthquake but still served by twelve clergy in about 808, and seen as ruins in the 10th century, so it may still have stood, damaged, at the Early Islamic stop. The Cardo sinks at Crusader, when a covered bazaar was built over it. Holy Zion is not modelled. Figures the sources don't give are marked `[est.]` in the code.
   The Crusader city (2026-12-03): the Holy Sepulchre as the Crusaders rebuilt it, St Anne, St James and St Mary of the Germans (`js/landmarks/`). The Holy Sepulchre has two states. Through the Crusader and Mamluk stops the rotunda carries the open, truncated timber cone shown in Amico's drawing and the bell tower stands at full height with a conjectural cupola, since the tower lost its top in 1546 and two more storeys in 1719, and the cone gave way to a dome after 1719. The Ottoman stop shows the church as it stands today: the ribbed blue-grey rotunda dome, the cut-down tower under red tiles, the Immovable Ladder and the Katholikon's gilded cross (put up in 1996, so later than the chapter; it belongs to today's skyline). Constantine's church still stands on the same site until step 5 sinks it. St James's dome is a placeholder, a low six-ribbed dome after Boase, until a roof-level photo confirms its form. St Mary of the Germans is shown as the ruin excavated after 1968, though at the Crusader stop it was still standing; no source describes it intact. The Dome of the Rock's Crusader ball and cross now cite Theoderich (about 1172), and al-Aqsa gains the Templars' vaulted annexes at the Crusader stop. Figures the sources don't give are marked `[est.]` in the code.
   The Mamluk city (2026-12-03): the Haram's western side and the Citadel (`js/landmarks/`). Bab al-Qattanin's portal (14.5 m, a five-tier muqarnas hood (three on phones) under a pointed semi-dome, the trefoil and sunburst in black and cream, the hood's voussoirs in red and cream with a black keystone) opens onto the 94.5 m cotton market, a plastered barrel vault with six oculi that follows the street down the hill. The western portico runs the length of the platform's west face, two storeys where madrasas stand over it, with the Iron Gate in it. The Sabil of Qaitbay (13.28 m) has its chamfered transition, drum, ogive dome with a carved-arabesque normal map and bronze finial. The Ashrafiyya's facade stands whole up to the Mamluk stop (1482) and with its upper storey broken from the Ottoman stop (the 1496 earthquake). The Ghawanima (38.5 m) and Bab al-Silsila (35 m) minarets: both heights come from sources Wikipedia flags. The Citadel stands on the Herodian tower's 20 m of drafted ashlar (whether Phasael or Hippicus is disputed), inside the line of the city wall, and its Ottoman minaret (1635–55, about 27 m) rises with the Ottoman chapter. Ablaq is kept to portals and voussoirs. Burgoyne's measurements weren't read; figures the sources don't give are marked `[est.]` in the code.
   The Ottoman landmarks (2026-12-03): the Hurva Synagogue, the Church of the Redeemer, the Dome of the Prophet and Christ Church (`js/landmarks/`), beside the walls and gates already built. The Hurva is the synagogue dedicated in 1864 and destroyed in 1948, not the 2010 reconstruction: four corner piers with a segmental arch on each face, a drum of 12 windows ringed by its veranda, a grey dome to 24 m, and only the north-east corner tower finished, with its upper level and small dome. Its domed block stands at the east end of the OSM footprint, on Hurva Square, with the rose window facing the square; the rest of the footprint is a plain low block, since no source says what filled it. The Church of the Redeemer (1893–98) follows the OSM footprint and the bell tower's mapped position at its south-west corner: a 40 m tower (one source gives 48 m) with a belfry, an arcaded gallery and a stone pyramid, a crossing dome on a drum of eight windows, and red tile roofs. OSM's wide east block conflicts with de.wikipedia's transept that doesn't project; the footprint is followed. The Dome of the Prophet (rebuilt 1539) is an open octagon of eight grey marble columns under red, black and white voussoirs and a lead dome, on the upper platform. Christ Church (1849) is a plain Gothic hall with a low-pitched gable, lancets and stepped buttresses, and no tower. None changes within the Ottoman chapter. Figures the sources don't give are marked `[est.]` in the code.
   Lost buildings and era states (2026-12-03): a landmark with `until` sinks into the ground over its successor era's chapter, on the same scrubbed scroll range that raises that era, and rises again when scrolling back; once sunk it is hidden, so it costs nothing at later stops. The Temple, the porticoes, the Royal Stoa, Robinson's Arch and the Antonia sink at the Byzantine chapter, the Nea at the Early Islamic, Constantine's Holy Sepulchre and the Cardo at the Crusader. Landmarks that change in place switch state when the chapter becomes active (half way through the camera's flight to its stop). The older eras' limestone recede applies to the OSM buildings only; the landmarks keep their own materials.
   The strata (2026-12-03): a closing chapter, `#strata`, after the Ottoman one. Its card is the heading, a sentence and an ordered list of the six eras, each name in its era's heading face; in the plain page that is all it is. Over the scene the card's heading and sentence are hidden (changed 2026-12-03: no caption interrupts the scroll from Ottoman to the split), the chapter is 200vh, and one timeline runs from its top at the centre, as the Ottoman card leaves, to the end of the map's tilt: the later city sinks away (0–6 %), the six era groups lift apart as the camera rises to a view above the city (6–33 %; 90 m between layers on desktop, 120 m on phones), hold (to 52 %, when the map card comes up) and settle back to the city as it stands while the tilt begins (52–77 %), the later city returning last (77–87 %), so all is settled before the map opens. Every era and landmark material below Ottoman is cut to one box over the Haram and the Holy Sepulchre (x −620 to 250 m, z −400 to 320 m) by four shared clipping planes, parked a million metres out when the strata is idle; the terrain isn't cut and stays as the ground under the Herodian layer. Once the layers are 60 m apart the lost buildings return in their own layers, and each landmark with era states shows its own era's state (the Holy Sepulchre with its Crusader cone, the Ashrafiyya whole). The Nea, St James, the Citadel and its minaret are hidden while split (outside the box or in front of it). The Ottoman layer stays whole on top, its full wall circuit included, and on both viewports the camera moves up and out as the layers part, to a view from above it that frames the whole circuit, and back as they settle (2026-12-03). Each boxed layer has an ink outline of the box, and the list items become labels beside their layers, the card's text staying hidden. The timeline marks no stop as current there and fills every stop. Phones keep under 100 draw calls while split (98 at the hold): only the Temple and Constantine's church return, St Mary of the Germans and Christ Church are hidden too, and there are no outlines. Unsplit, phones look from a closer view to the south-east, the Haram in front and the walled city behind it, which leaves the Citadel, its minaret, Christ Church and St James out of frame; they move out east to a further view, framing the whole Ottoman circuit, as the layers part and back as they settle, so nothing is hidden for the arrival or the end of the page (94 calls settled, at most 86 on the way in; it was 101–106 when phones saw the whole city). The strata stop is a leg of its own in the camera path, so the earlier legs are unchanged.
5. **The map and supporting pages.** The tilt into isometric, map controls, era toggles, hover tooltips and detail panels. The fragments page and the about page.
   *Gate: every graded feature works on the deployed site.*
   The map, built locally (2026-12-03; Playwright at 1440×900 and 390×844, no errors but the 7 AIC records Cloudflare refuses from localhost): `#map`, a section after the strata, tilts the camera on scroll from the strata's end into an isometric view of the whole Old City (true isometric, 35.26° down, from the south-south-west), and its "Explore the map" button hands it over on an orthographic camera with MapControls: drag to pan, wheel or pinch to zoom, right-drag or two fingers to turn, the view held over the walls and away from the terrain's edge. A bar of seven era toggles (six eras and the later city) sinks and raises each one as the story raised it. Hovering a building shows its name and era, and clicking it outlines it and opens a detail panel with its note and source; a building not in the landmark table shows its OpenStreetMap name (or "Unnamed building") and era, with a link to it on OpenStreetMap, and a lost building's panel says it no longer stands. Only what is drawn is outlined, so a lost building or a toggled-off era picked from the list gets the panel but no outline. "Landmarks by era", the same list as buttons, glides the view to each one. Escape or "Continue the story" resets the toggles and returns the page to scrolling. Without 3D the section is that list, and the panel opens from it. Phones stay at 98 draw calls in the map (99 with a building outlined) and at most 96 in the tilt, with the later city's roof tanks, solar panels and window recesses hidden from the tilt's first frame. The gate still needs the live site and a real phone.
   Auto-entry (2026-12-15): the "Explore the map" button is gone. Reaching the tilt's end opens the map by itself; the tilt's last stretch blends the perspective projection into the map's orthographic one, so the handover shows no jump (checked by screenshot at 1440×900 and 390×844). After "Continue the story", scrolling on reaches the sections below, and header links to them pass through. Arrow-key pan and turn are about 6× faster.
   Decided: the toggles go through `story.js`'s rise (each era's rise times its toggle), not `group.visible`, which `tick` owns. The Haram platform (Herodian) and the upper platform (Early Islamic) stay standing when their eras are off, so nothing later floats. The lost buildings stay off the map, since the strata shows them and two of them share a site with their successors. The hover highlight is an edge overlay, not OutlinePass, since phones get no post-processing. The sun stays at the strata's sunset.
   The supporting pages, built locally (2026-12-03; Playwright at 1440×900 and 390×844): `fragments.html` shows all 29 museum objects by era, each with its date, medium, credit and a link to the museum's record, fetched live through `fragments.js`'s `fetchFragments()` (the story's own fetch, so AIC falls back to its snapshot here too). `about.html` credits the museum APIs, OpenStreetMap, the terrain tiles, the CC0 textures and sky, the fonts and libraries, and the 70 Wikimedia photographs the ornament is drawn after, with a note on process. Both are plain pages (`html.no-3d`, no CDN imports), linked from the story's header and footer and from the fragment dialog. Decided: the ornament is traced from those photographs, not from the museum objects, so the concept now says so and the fragments page presents the objects as each era's fragments. Authors whose Commons names are in Hebrew script are credited by the English names Commons gives (Shlomo Roded, Stav Konchtyk, Zeev Stein, Hans Pinn) or transliterated (Yael Y.). Gate passed on the live site (2026-12-03, Playwright at 1440×900, 390×844 touch, and reduced motion; no console errors): all 29 museum objects load live, every chapter goes active in order, the strata splits and settles, the map's Explore, toggles, hover, outline, panel and Escape work, the fragment dialog stops and restarts Lenis, and the fallback shows every card and the landmark list with its panel. The W3C checker finds no errors on the three live URLs (4 info warnings on the story page). Phones peak at 99 draw calls (strata hold), but at about 1.1–1.4M triangles, not under 500k: the olive trees in `flora.js` are 13,420 instances of 70 triangles (939k) on phones. Still to do: a real phone's frame time. Changed (2026-12-03): the two pages are folded into the story as `#fragments` and `#about`, after the map, so the scroll runs on past the map into them with no page change. They are opaque, sliding up over the city; the renderer skips drawing once they cover it, Explore scrolls to the tilt's end (not the page's), and one fetch fills both the chapters' buttons and the fragments' cards. `fragments.html`, `about.html` and `fragments-page.js` are gone.
6. **Polish, the last 10 percent.** Motion timing, type, spacing, the loader, phone layouts, keyboard access, the fallback, HTML validation, title and meta tags, sound.
   Built locally (2026-12-04; Playwright at 1440×900, 1024×768, 390×844 and 844×390, in 3D and with reduced motion; the W3C checker shows 0 errors). Phones: two-lobed olives on a 13 m lattice with fewer scattered oaks, 46 triangles a tree, so every story stop but Ottoman and the strata hold stay under 500k triangles (from 1.0–1.1M), at the same draw calls. Still over: Ottoman (739k) and the map's today state (1.12M), mostly the later city's roof props and today's buildings, not trees. The loader turns through the six eras' corners, one per boot milestone, and ends with the scene's reveal. The fallback shows each chapter's still, captured from the 3D at its stop (re-capture after a scene change), and the head has an icon, theme colour and share preview (`strata-og.jpg`). Sound: one instrumental iTunes preview per era, off by default, looked up on the first click and crossfaded through Web Audio; all six are instrumental so no era gets sacred music the others lack. Keyboard: era-ink focus rings, arrow keys pan the map, in-page links glide and move focus to their heading. The camera's speed changes at some stops come from `route.js`'s per-leg Catmull–Rom parameters, not the scroll remap; evening them out (arc length) would reshape every tuned flight, so they stay. The music picks were chosen from titles and credits; listen to all six before shipping.
   *Gate: the deployed site on a real phone, end to end, with sound on.*

## Risks and open questions

- **Phone performance.** 2,125 buildings, terrain and detailed landmarks on a phone GPU. Merge geometry, keep textures small, and test on a real device every phase.
- **GitHub Pages.** Large glTF and texture files load slowly. Compress models (Draco or meshopt) and keep the first view light.
- **Museum images vary.** Some objects have no public image. Pick two or three backups per era.
- **Overpass data.** OSM footprints can be missing or rough in places. Fix by hand in the snapshot where a landmark matters.

# Early Islamic

Research brief for Phase 4 (2026-12-02). Hex colours are estimates or photo samples; figures marked [est.] or [derived] are not from a published source.

I've finished the research brief below. No project files were changed. Every number has a URL. Anything I measured from OSM or from photos is marked **[derived]**, and anything I couldn't confirm on a fetched page is marked **[unverified]**.

# Research brief: Dome of the Rock, Dome of the Chain, al-Aqsa and the upper platform

## 0. Two problems with the scene setup

**The scene origin is about 13 m from the building's centre.**
- The centre of the OSM footprint ([way/4709536](https://www.openstreetmap.org/way/4709536)) lands at scene **(x −9.9, z +9.1)** using `geo.js`'s projection.
- That matches the building's own coordinates, 31.77806 N 35.23528 E ([Wikipedia](https://en.wikipedia.org/wiki/Dome_of_the_Rock)).
- So 31.7781 / 35.2354 is not the building's centre. Build the model at (−9.9, +9.1), or move the origin.

**The footprint heights in the data are wrong.** `oldcity.geojson` extrudes the Dome of the Rock at its OSM tag of `height: 17`. The real building is 12.1 m to the parapet and about 38 m to the finial tip. The hand-built model has to replace these extrusions for the Dome of the Rock (17), the Dome of the Chain (9), al-Aqsa (20) and the arcades (6).

## 1. Dome of the Rock (691–92)

### Plan and orientation

**Octagon size**
- Each side averages **20.59 m**, according to Creswell: "a large octagon averaging about 20.59 m. a side". This is quoted in [aboutislam.net PDF p.1–2](https://aboutislam.net/wp-content/uploads/2017/12/Dome-of-the-Rock-Sakhrah.pdf), from Creswell, *Short Account*, p.20.
- The Beit al-Maqdis encyclopaedia gives 20.60 m per side and 52 m across the whole building ([isravakfi](http://www.isravakfi.org/wiki/index.php/%D9%82%D8%A8%D8%A9_%D8%A7%D9%84%D8%B5%D8%AE%D8%B1%D8%A9)).
- The OSM edges measure 20.2–20.4 m **[derived]**.
- Geometry from the 20.59 m side: circumradius **26.90**, apothem **24.85**, across the flats **49.71**, across the corners **53.80** m.
- Wikipedia's figures of "60 m wide, 36 m high" per side are feet mislabelled as metres. Ignore them.

**Orientation [derived]**
- Every OSM edge runs at 9° + k·45°. The octagon is rotated **about 9° counter-clockwise from true north** (seen from above, with north up).
- The four door faces point to azimuths **351° (N), 81° (E), 171° (S) and 261° (W)**. Sources describe the doors as "each facing one of the cardinal directions" ([Discover Islamic Art](https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Bpa%3BMon01%3B4%3Ben)).
- An independent check: the Dome of the Chain sits at azimuth **80.7°** from the Dome of the Rock's centre, which is exactly on the east door's axis.
- The al-Aqsa footprint's edges run at 10° and −80°, so the whole Haram shares this skew.

**Vertex coordinates (scene metres, centred at (−9.9, 9.1), corners at azimuth 13.5° + 45°k)**
- v0 (−3.62, −17.06)
- v1 (13.04, −4.96)
- v2 (16.26, 15.38)
- v3 (4.16, 32.04)
- v4 (−16.18, 35.26)
- v5 (−32.84, 23.16)
- v6 (−36.06, 2.82)
- v7 (−23.96, −13.84)

**Where the door faces' centres are, with their outward normals**
- N: (−13.79, −15.45), normal (−0.156, −0.988)
- E: (14.65, 5.21), normal (0.988, −0.156)
- S: (−6.01, 33.65), normal (0.156, 0.988)
- W: (−34.45, 12.99), normal (−0.988, 0.156)

If you use three.js `CylinderGeometry(…, 8)`, its first vertex sits at +z (azimuth 180°). It needs `rotation.y = −13.5°` (−0.2356 rad) to match the list above. A bare +9° would be wrong by 22.5°. The safest option is to build from the vertex list.

### Walls and windows

**Wall height:** **9.50 m**, plus a **2.60 m** parapet, so the parapet top is at **12.10 m** (Creswell, [PDF p.2](https://aboutislam.net/wp-content/uploads/2017/12/Dome-of-the-Rock-Sakhrah.pdf)). My measurements on [photo WAT 6443](https://commons.wikimedia.org/wiki/File:16-04-04-Felsendom-Tempelberg-Jerusalem-RalfR-WAT_6443.jpg) give 11.9 m.

**Bays:** "seven bays in each side… the bay at each end of each side, or sixteen in all, are treated as blind panels. The remainder are each pierced in their upper part by a window" (Creswell, same page).
- On the four door faces, the middle bay is the door. That leaves 4 windows on those faces and 5 on the others ([isravakfi](http://www.isravakfi.org/wiki/index.php/%D9%82%D8%A8%D8%A9_%D8%A7%D9%84%D8%B5%D8%AE%D8%B1%D8%A9)).
- Total: **36 windows** ([Wikipedia](https://en.wikipedia.org/wiki/Dome_of_the_Rock)).
- The bays repeat every 20.59 / 7 = **2.94 m**.

**Zones up the wall face, from photo WAT 6443 (36.7 px/m) [derived]**

| Zone | Height (m) | What it looks like |
|---|---|---|
| Plinth and step | 0–0.5 | Marble |
| Marble dado | 0.5–4.3 | Upright white-grey veined panels with thin pilaster strips; some have circle or lozenge inlay |
| Window arcade | 4.3–8.25 | 7 slightly pointed arches. Openings about 1.8 m wide and 3.3 m tall, with deep reveals (about 0.3 m inset). Framed by striped turquoise/cobalt rod tiles. Pilaster strips between the arches carry white-ground blue diamond tiles. Each window is a deep grille (pierced ceramic lattice). The blind end bays are filled with yellow-and-green tile panels. |
| White diamond band | 8.25–8.8 | |
| Turquoise rod course and yellow-green floral frieze | 8.8–9.5 | Small water spouts at about 9.5 m mark the roof line |
| Parapet | 9.5–12.1 | Bottom to top: white/blue cartouche panels (about 0.7 m); a turquoise strip; the **inscription band** (about 0.9–1.0 m) of white thuluth on cobalt; a small floral border (about 0.3 m); a thin coping |

**The inscription band:** Surah Ya-Sin runs "across the top of the tile work". Surah al-Isra is above it, on the drum ([Wikipedia](https://en.wikipedia.org/wiki/Dome_of_the_Rock)). The band's colour and size come from [Façade 01](https://commons.wikimedia.org/wiki/File:ISR-2013-Jerusalem-Temple_Mount-Dome_of_the_Rock-Fa%C3%A7ade_01.jpg).

### Doors and porches

There are four porticoes ([Wikipedia](https://en.wikipedia.org/wiki/Dome_of_the_Rock): "vaulted porticos preceding the four entrances", one of them a 20th-century reconstruction).
- The south porch is a colonnade of marble columns with Corinthian-type capitals, some of them pink or grey. Its flat roof sits at about the dado top (4.3 m), and a raised central arch sits over the door. It spans about 3 bays (about 9 m) and is about 3 m deep **[derived from [Fasade](https://commons.wikimedia.org/wiki/File:Dome_of_Rock_Fasade.jpg)]**.
- At least one other door (in WAT 6443) has only a shallow porch: two columns and a tile-filled arched hood.
- **Check each door's porch against photos before building them.**

### Ambulatory roof

- A low lean-to of metal sheeting, sloping about 12° from behind the parapet up to the drum.
- It meets the drum at about 13.3 m.
- It is visible only from above **[derived from [Dehio section](https://commons.wikimedia.org/wiki/File:Dehio_10_Dome_of_the_Rock_Section.jpg)]**.

### Drum

**Size**
- Inner diameter **20.44 m**, with "a high drum, pierced with sixteen windows" (Creswell, [PDF p.1](https://aboutislam.net/wp-content/uploads/2017/12/Dome-of-the-Rock-Sakhrah.pdf)).
- Outer diameter **about 22.5 m** **[derived from Dehio, scaled so the inner drum = 20.44 m]**.
- The exterior shows from the roof (about 13.3 m) up to the cornice (about 19.4 m). From the ground, about 3 m of it shows above the parapet.

**Tiling:** 16 windows alternate with 16 panels, in white-ground lozenge and green/blue patterns. An inscription band runs under the cornice. Seen in [WAT 6443](https://commons.wikimedia.org/wiki/File:16-04-04-Felsendom-Tempelberg-Jerusalem-RalfR-WAT_6443.jpg) and [exterior](https://commons.wikimedia.org/wiki/File:Dome_of_the_Rock_exterior.jpg).

**Cornice:** a gilded projecting ring about 1.1 m beyond the dome's base, putting the cornice ring at roughly 24.8 m across **[derived from the [Abu Tor telephoto](https://commons.wikimedia.org/wiki/File:Dome_of_the_Rock_from_Abu_Tor_Promenade_(7089801993).jpg)]**.

### Dome

**Your ~20.4 m figure is the inside diameter.** The outer gilded shell is **about 22.6 m** across at its springing, with its widest point (the base of the curve) at about 19.4 m above the floor **[derived from Dehio]**. The wooden dome is double-shelled.

**Height of the outer shell**
- The apex is at about 32.8 m on the Dehio scale.
- Scaling Dehio's wall up to Creswell's 12.1 m gives about 34.5 m.
- The rise is 13.4 m, so **rise / springing radius ≈ 1.19**.
- The Abu Tor telephoto, which is nearly level with the dome, gives **about 1.20**. That confirms the Dehio profile. Other photos gave 1.10–1.30 because of perspective.

**Profile for `LatheGeometry`** [derived from Dehio]. The values are normalised: r₀ = 11.29 m, height measured from the springing.

| height / r₀ | radius / r₀ |
|---|---|
| 0.000 | 1.000 |
| 0.093 | 0.998 |
| 0.186 | 0.991 |
| 0.278 | 0.977 |
| 0.371 | 0.954 |
| 0.464 | 0.923 |
| 0.557 | 0.886 |
| 0.650 | 0.838 |
| 0.742 | 0.775 |
| 0.835 | 0.701 |
| 0.928 | 0.608 |
| 1.021 | 0.485 |
| 1.067 | 0.408 |
| 1.114 | 0.313 |
| 1.160 | 0.193 |
| 1.183 | 0.109 |
| 1.190 | 0.000 |

- The sides start vertical and the shoulders are full.
- The profile ends in a slightly pointed apex with a short neck for the finial.
- **Fallback curve:** a two-centred arc with centre offset 0.205 r₀ and radius 1.205 r₀. It undershoots the shoulders by about 5%, so use the table instead.

**Gilded plates:** about **80 columns around the base and about 18 courses**, each plate roughly 0.9 m **[derived from photos]**.
- This fits "around 1,200 copper and nickel plates painted with 24 carat gold" ([King Abdullah II site](https://kingabdullah.jo/en/hashemites/fourth-hashemite-restoration-1990-1994-1)).
- The "5,000 plates" figure is **[unverified]**.

**Finial:** a stack of three gilt bulbs topped by a near-closed upward crescent, **about 4.5–5 m** tall (0.20–0.23 × the dome's diameter in two level photos) **[derived]**.

**Total height**
- "35 m" ([isravakfi](http://www.isravakfi.org/wiki/index.php/%D9%82%D8%A8%D8%A9_%D8%A7%D9%84%D8%B5%D8%AE%D8%B1%D8%A9)) without saying where it is measured to.
- My own stack gives an apex of about 33.5 ± 1 m and a **finial tip of about 38 m**. The 35 m is probably the apex, or a rounded figure.
- Recommendation: put the apex at 33.5 m and the finial tip at 38 m.

### Covering history (for the era states)

| Period | Dome covering | Source |
|---|---|---|
| Before 1959 | Blackened lead | [Wikipedia](https://en.wikipedia.org/wiki/Dome_of_the_Rock) |
| 1959–64 | Aluminium-bronze from Italy. Wikipedia also says "covered with gold leaf". Accounts conflict. | Wikipedia |
| 1993–94 | 80 kg of gold; King Hussein's US$8.25 m donation | [Wikipedia](https://en.wikipedia.org/wiki/Dome_of_the_Rock), [meer](https://www.meer.com/en/73523-the-1993-restoration-of-the-dome-of-the-rock) |

- Wikipedia gives the regilding as 1993 in one section and 1995 in another.
- Earlier, the covering was "lead covered with a thin layer of gold-plate" ([Discover Islamic Art](https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Bpa%3BMon01%3B4%3Ben)).
- **Tiles:** Suleiman's tiles were added in 1545–52 ([Discover Islamic Art](https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Bpa%3BMon01%3B4%3Ben)), probably made locally. They were "replaced between 1960 and 1962 with copies produced in Italy", and how faithful those copies are is unclear ([Wikipedia](https://en.wikipedia.org/wiki/Dome_of_the_Rock)).
- Before Suleiman, the exterior had a marble dado below and glass mosaic above, none of which survives.
- **Interior (note only):** 16 drum supports (4 piers and 12 columns), and an octagonal arcade of 24 piers and columns.

## 2. Dome of the Chain (Qubbat al-Silsila)

**Position [derived]:** centre at scene (31.8, 2.3), which is **42.3 m from the Dome of the Rock's centre at azimuth 80.7°**, on the east door's axis. That leaves a clear gap of about 10 m. Source: [way/45099263](https://www.openstreetmap.org/way/45099263).

**Plan**
- Diameter **14 m**.
- An outer **11-sided** arcade of 11 columns and an inner **hexagon of 6 columns**, 17 columns in all, plus the mihrab.
- It has no walls ([Wikipedia](https://en.wikipedia.org/wiki/Dome_of_the_Chain)).
- OSM maps it as a 12-gon, which is wrong. Use 11 sides.
- The article itself conflicts, with one section calling the arcade "initially fourteen-sided".

**Elevation [derived, from the [south-exposure photo](https://commons.wikimedia.org/wiki/File:Jerusalem-2013(2)-Temple_Mount-Dome_of_the_Chain_(south_exposure).jpg) at about 112 px/m]**

| Part | Height (m) | Notes |
|---|---|---|
| Columns with capitals | about 4.1 | Grey-green veined marble, Corinthian-type capitals |
| Painted beam | at about 4.1 | Yellow |
| Tiled fascia | up to about 5.7 (lower eave) | Arched, open bays with striped voussoirs (turquoise, cobalt, maroon, white) and blue-white spandrels. The bay above the mihrab is closed with a green/yellow star panel. |
| Lead-sheet roof over the ring | to about 7.0 | |
| Tiled **hexagonal** drum | about 7.0–8.3 | About 7.5 m across; blue/white and yellow panels |
| Lead dome | apex about 11.3 | About 5.7 m diameter, **ribbed** with about 24 gores. The 6 drum windows are blocked. |
| Finial (bulbs and crescent) | to about 12.5 | |

**Mihrab:** a white marble half-cylinder about 3.4 m wide with a half-dome, on the south side.

**Tiles:** Suleiman's, from 1561, with more added in 1760/61 ([Wikipedia](https://en.wikipedia.org/wiki/Dome_of_the_Chain)).

## 3. Al-Aqsa (al-Qibli) Mosque

**Footprint:** **83 × 56 m** ([Wikipedia](https://en.wikipedia.org/wiki/Al-Aqsa_Mosque)), or 80 × 55 m ([Madain](https://madainproject.com/al_aqsa_mosque), [travelpalestine](https://www.travelpalestine.ps/ar/Site/366)). Its long axis runs N–S on azimuth 170°.
- The OSM north edge measures 55.4 m. The footprint's centroid is at scene (38.8, 229) **[derived]**. Source: [way/280309331](https://www.openstreetmap.org/way/280309331).
- It has 7 aisles. The central nave is twice the width of the others and has a gabled roof; the side aisles are lower.
- The roofs are lead, which Qaitbay restored.

**Dome:** "concrete with lead sheeting", silver-grey, at the south end over the central nave.
- It burned in 1969, was re-covered in anodised aluminium, and was put back to lead in 1983 ([Wikipedia](https://en.wikipedia.org/wiki/Al-Aqsa_Mosque)).
- Inside, it is about 17–17.7 m from floor to the dome's top. This figure appeared only in search snippets, so it is **[unverified]**.
- The outer diameter is **[unverified]**. Estimate about 11–12 m from imagery.

**North porch:** **7 pointed arches**, one in front of each of the 7 north doors ([travelpalestine](https://www.travelpalestine.ps/ar/Site/366)).
- Its façade was built by the Ayyubid prince al-Mu'azzam 'Isa around 1217–18, with a pendentive dome over the main entrance ([Wikipedia](https://en.wikipedia.org/wiki/Al-Mu%27azzam_Isa)).
- It is pale limestone with a flat roof.
- Wikipedia's "fourteen arches" is flagged as disputed.

**Minarets** ([Wikipedia](https://en.wikipedia.org/wiki/Minarets_of_Al-Aqsa))

| Minaret | Height | Position | Form |
|---|---|---|---|
| Ghawanima | **38.5 m** | NW corner | Square shaft, octagonal top |
| Bab al-Silsila | 35 m (cn) | West side | Square, all stone, lead-covered dome |
| Fakhariyya | **23 m** ([Madain](https://madainproject.com/minarets_of_al_aqsa_mosque)) | SW corner | Square, lead dome |
| Bab al-Asbat | not given | North, by the Tribes' Gate | Cylindrical shaft, 1367 |

The Ghawanima and Bab al-Silsila caps are lead-grey ribbed domes, as seen in the [close-up photo](https://commons.wikimedia.org/wiki/File:Dome_of_the_Rock_close_up.jpg).

## 4. Upper platform and arcades (qanatir / mawazin)

**Height and size**
- About **4 m** above the lower court ([Madain](https://madainproject.com/dome_of_the_rock), [isravakfi](http://www.isravakfi.org/wiki/index.php/%D9%82%D8%A8%D8%A9_%D8%A7%D9%84%D8%B5%D8%AE%D8%B1%D8%A9)).
- The stairs have 9–25 steps, so the drop varies around the edge, because the lower court slopes.
- Extent **[derived from the OSM arcade positions]**, relative to the Dome of the Rock's centre: about −40 m (W) to +81 m (E), and −106 m (N) to +63 m (S). That is roughly 125 × 170 m, consistent with 23 dunams / 6 acres.
- The Dome of the Rock sits well west of the platform's centre.
- Paving: pale limestone slabs.

**Arcades:** eight free-standing arcades at the stair heads, each with "2 to 4 columns, set between two pilasters" ([Wikipedia](https://en.wikipedia.org/wiki/Al-Mawazin)). The arch count is columns + 1. Columns, heights and step counts are from [Al Jazeera](https://aljazeera.net/encyclopedia/2016/2/28/%D8%A8%D9%88%D8%A7%D8%A6%D9%83-%D8%A7%D9%84%D9%85%D8%B3%D8%AC%D8%AF-%D8%A7%D9%84%D8%A3%D9%82%D8%B5%D9%89-%D9%85%D8%B9%D8%A7%D9%84%D9%85-%D8%AA%D8%AD%D8%B5%D9%86-%D9%82%D8%A8%D8%A9). OSM position and length are **[derived]**.

| Arcade | Rel. to Dome of the Rock | OSM length | Columns → arches | Height | Steps | Date |
|---|---|---|---|---|---|---|
| East | (81, −11) | 18 m | 4 → 5 | 6.5 m | 25 | Abbasid 10th c. |
| North-east | (33, −106) | 10 m | 2 → 3 | 7 m | 11 | 1325 |
| North (central) | (−10, −101) | 13 m | 2 → 3 | 7.5 m | 9 | 1321 |
| North-west | (−58, −85) | 17 m | 3 → 4 | about 7 m | 23 | 1376 |
| West | (−35, 12) | 15 m | 3 → 4 | (not given) | 24 | 951 |
| South-west | (−45, 63) | 10 m | 2 → 3 | 7 m | 24 | 1472 |
| South (central) | (14, 63) | 14 m | 3 → 4 | 6.5 m | 20 | Umayyad? |
| South-east | (57, 56) | 13 m | 2 → 3 | 6.5–7 m | 19 | 1021 |

- OSM's orientations show the NW and SW arcades stand on the **west** edge, running N–S. That gives 1 E / 2 N / 2 S / 3 W, which agrees with Arabic Wikipedia rather than Al Jazeera's names.
- The columns are marble, with round arches and stone spandrels.

**Trees [under-researched]:** tall cypresses, umbrella pines, olives and palms, mostly in the lower court to the north and east and along the edges, as seen in the [exterior photo](https://commons.wikimedia.org/wiki/File:Dome_of_the_Rock_exterior.jpg) and [Tempelberg 13](https://commons.wikimedia.org/wiki/File:Tempelberg_-_13.jpg). The upper platform is mostly bare paving.

## 5. Colours (sRGB)

**Targets for matching the look at a distance.** These are averages of photo areas. The lighting is as noted.

| Surface | Lit | Shade or oblique | Source |
|---|---|---|---|
| Tiled arcade zone | #4b6774 (oblique sun) | #384d58 (face-on, low sun) | [WAT 6443](https://commons.wikimedia.org/wiki/File:16-04-04-Felsendom-Tempelberg-Jerusalem-RalfR-WAT_6443.jpg), morning |
| Parapet with inscription | #455767 | — | WAT 6443 |
| Drum | #394a54 | — | WAT 6443 |
| Marble dado | #b9afa8 (lit) | #898280 (shade) | WAT 6443 |
| Platform paving | #d4bca3–#e7dfd8 | #cbb197 | WAT 6443, Tempelberg 13 |
| Lead dome (Dome of the Chain) | #8c8b8e | #3b3739 | [DoC south](https://commons.wikimedia.org/wiki/File:Jerusalem-2013(2)-Temple_Mount-Dome_of_the_Chain_(south_exposure).jpg) |
| Gold dome (photo) | #e9ca7a–#f2cf89 | #8f6c39–#7b5c37 | [exterior](https://commons.wikimedia.org/wiki/File:Dome_of_the_Rock_exterior.jpg), [close up](https://commons.wikimedia.org/wiki/File:Dome_of_the_Rock_close_up.jpg) |

**Suggested base colours (for the materials and the tile generator)**
- **Gold:** metalness 1, F0 #ffe39d (the standard value for gold). A warmer tint of #f2c56b also works. Roughness 0.25–0.4, with ±0.1 variation per plate and dark seams between plates.
- **Glazes:**
  - cobalt #1f2f8f
  - turquoise #2fa3c0 (measured #389fb2)
  - white #f0efe8
  - yellow #d9c14a
  - green #1f7a50
  - black outline #1a1a1a
- **Marble:** #dcd8ce, with grey veins #8a8a86 and pink-veined frames #c9a99a.
- **Limestone:** #d6bf9c.

I dropped samples whose box straddled features, such as a gold reading that came out darker than the shadow, and white marble that read implausibly dark.

## 6. Reference images

All of these are CC BY-SA or CC BY. Use them as reference only, and generate the tile textures rather than tracing them (project rule).
- [Dehio section](https://commons.wikimedia.org/wiki/File:Dehio_10_Dome_of_the_Rock_Section.jpg)
- [Creswell: façade stripped, 1873–74](https://commons.wikimedia.org/wiki/File:Jerusalem._The_Dome_of_the_Rock._West_and_south-west_fa%C3%A7ades_when_partly_stripped_in_1873-74_(from_K._A._C._Creswell_1969).png)
- [WAT 6443 (a full face, nearly head-on)](https://commons.wikimedia.org/wiki/File:16-04-04-Felsendom-Tempelberg-Jerusalem-RalfR-WAT_6443.jpg)
- [Façade 01 (tile bands)](https://commons.wikimedia.org/wiki/File:ISR-2013-Jerusalem-Temple_Mount-Dome_of_the_Rock-Fa%C3%A7ade_01.jpg)
- [Façade detail 01 (one window bay)](https://commons.wikimedia.org/wiki/File:ISR-2013-Jerusalem-Temple_Mount-Dome_of_the_Rock-Fa%C3%A7ade_(detail)_01.jpg)
- [Abu Tor telephoto (dome profile)](https://commons.wikimedia.org/wiki/File:Dome_of_the_Rock_from_Abu_Tor_Promenade_(7089801993).jpg)
- [Dome of the Chain from the south](https://commons.wikimedia.org/wiki/File:Jerusalem-2013(2)-Temple_Mount-Dome_of_the_Chain_(south_exposure).jpg)
- [South porch](https://commons.wikimedia.org/wiki/File:Dome_of_Rock_Fasade.jpg)

## 7. What most sells realism, in order

1. **Correct position, 9° skew and proportions.** That means 49.7 m across the flats, a 12.1 m wall, and a 22.6 m outer dome on a drum that shows only about 3 m above the parapet. A dome that is too small or too high is the most common giveaway.
2. **The dome profile from the table,** with its full shoulders and short pointed apex, plus a 4.5–5 m finial.
3. **Gold as a rough metal with visible plate seams** (about 80 × 18 plates), so it doesn't look like a smooth gold ball.
4. **The pale marble lower band against the dark blue tiles above** (split at 4.3 m / 12.1 m). This contrast reads from 300 m.
5. **Recessed window arches,** 7 bays per face with deep reveals, so they cast shadow.
6. **The parapet inscription band and the gilded drum cornice ring** as distinct horizontal lines.
7. **Context at the right scale:** the raised platform's edges and stairs, the arcades, the Dome of the Chain on the east axis, and the grey lead domes of al-Aqsa and the minarets for colour contrast.
8. **Cypress silhouettes** in the lower court.

I didn't open Creswell, Grabar or Rosen-Ayalon directly: Archnet returned 429 errors and Heidelberg blocked bots, so I read Creswell's figures as quoted elsewhere. The al-Aqsa dome's diameter and height are still unconfirmed. Dehio's 19th-century drawing is the main source for the dome profile; it is consistent with the Abu Tor photo, but that is the only cross-check.

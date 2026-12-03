# Byzantine

Research brief for Phase 4 (2026-12-02). Hex colours are estimates or photo samples; figures marked [est.] or [derived] are not from a published source.

I have the research. Here is the brief.

# Byzantine Jerusalem (4th–7th c.): modelling brief

**Conventions.** Positions are computed with the formula in `js/geo.js` against `data/oldcity.geojson`. Elevations are sampled from `data/terrain.json`. Every number has a URL, and conflicting figures are given side by side. Hex colours have no source: they are my visual estimates, listed in section 6.

**Repo anchors**
- `data/landmarks.json` already tags these as `byzantine`:
  - Cardo: `node/560716500`
  - Golden Gate: `way/291836693`
  - Nea: `way/292083145`
- The Holy Sepulchre (`way/1022672085`) is tagged `crusader`. The Constantinian complex below would be a second, pre-1009 state of that site, which is a scope decision for you.

---

## 1. Constantine's Holy Sepulchre complex (326–335; burnt 614, restored, razed 1009)

**Where it sits**
- The OSM footprint of today's church spans x −583…−478 and z −66…+12.
- The Cardo runs just east of it, along Beit HaBad (Khan ez-Zeit) at x ≈ −427…−440, almost exactly north–south (bearing about 0–3°).
- So the Constantinian complex ran about 150 m from the rotunda's west wall to the Cardo. That matches the old reconstructions' total of 475 ft / 145 m ([Catholic Encyclopedia](https://www.newadvent.org/cathen/07425a.htm)).
- Ground is about 775 m at the rotunda and about 762 m at the Cardo end: a 12–13 m fall from west to east, which is the reason for the entrance steps.

**Axis, east to west.** Getting this backwards flips the whole complex.
1. Propylaea on the Cardo, with steps up.
2. Atrium.
3. Martyrium basilica: three doors in its east wall, apse at its **west** end.
4. Triportico (open court), with Golgotha in its south-east corner.
5. Anastasis rotunda at the far west, its entrance facing east.

Sources:
- Eusebius, *Life of Constantine* 3.37 puts the "three gates, placed exactly east" ([NewAdvent](https://www.newadvent.org/fathers/25023.htm)).
- The JVL gives the sequence from the Cardo to the eastern atrium, the basilica, the inner atrium and the rotunda furthest west, with the apse at the western end ([JVL](https://jewishvirtuallibrary.org/the-church-of-the-holy-sepulcher)).
- Some text paraphrases of Eus. 3.38 say the apse was at the "eastern end". Ignore that; the physical remains put it at the west.

### 1a. Propylaea and steps
- Eusebius (3.39) says the "public entrance gates" stood in the open marketplace and were finely made, so passers-by could see inside ([NewAdvent](https://www.newadvent.org/fathers/25023.htm)).
- The Madaba Map shows four white steps rising from the Cardo to a three-door east facade with a triangular pediment ([BAS](https://library.biblicalarchaeology.org/sidebar/understanding-the-madaba-map/)).
- To model: a colonnaded porch about as wide as the basilica (~40 m), on 4–8 steps (~2 m total rise), with three openings. The width and the number of steps are estimates.
- Ruins of this entrance are claimed in the Russian Alexander Nevsky compound, but I found only tourist-grade sources for that ([seetheholyland](https://www.seetheholyland.net/?p=6101)).

### 1b. Atrium (east court)
- A court with colonnades on its sides and gates (Eus. 3.39).
- No excavated dimensions found. Make it basilica-wide (~40 m) and about 25–30 m deep, which fills the remaining ~145 m. That depth is an estimate.
- A vaulted cistern lies under part of it ([JVL](https://jewishvirtuallibrary.org/the-church-of-the-holy-sepulcher)).

### 1c. Martyrium basilica

| Part | Value | Source |
|---|---|---|
| Plan | 40 × 58 m (Corbo) or 40 × 49 m (Coüasnon) | [Corps CMHL 13203](https://dig.corps-cmhl.huji.ac.il/rep_church_full/13203) |
| Nave width | ~15 m | same |
| Aisles | four, two each side (five-aisled overall) | same |
| Aisle columns | ~4.8 m high; 14 per row (Coüasnon) or 16 (Corbo) | same |
| Galleries | over the side aisles; gallery columns 3.6 m | same |
| Nave height | 22 m, floor to ceiling (Coüasnon) | same |
| Apse | internal (inside the west wall); a hemisphere ringed by 12 columns topped with silver bowls | same; Eus. 3.38 |
| Roof | timber rafters, covered in lead outside "against the rains of winter" | Eus. 3.36 ([NewAdvent](https://www.newadvent.org/fathers/25023.htm)) |
| Ceiling | carved coffers, gilded | Eus. 3.36 |
| Exterior walls | polished, close-fitted stone | Eus. 3.36 |
| Floor | coloured marble slabs | Eus. 3.36 |

- Section to build: a tall clerestoried nave (22 m) with lower double-pitched aisle roofs, and galleries over the aisles: two storeys of colonnade on each side (Eus. 3.37).
- The inner aisles ended at a west wall. The outer aisles opened onto the Triportico (Corps 13203).
- Another source gives a basilica width of ~22 m ([Burning Farm](https://burning.farm/essays/the-basilica-and-the-rotunda)), but it is unsourced. Use 40 m.

### 1d. Triportico (garden court) and Golgotha
- An open court paved in light polished stone, colonnaded on three sides (Eus. 3.35).
- Golgotha stood in one corner, the south-east ([Wikipedia](https://en.wikipedia.org/wiki/Church_of_the_Holy_Sepulchre)).
- Its size follows from the gap between the basilica's west wall and the rotunda (~30 × 40 m, an estimate).
- Model Golgotha as an irregular block of exposed rock about 5 m high, perhaps with a cross on top. I found no sourced dimensions for it.

### 1e. Anastasis rotunda

| Part | Value | Source |
|---|---|---|
| Outer diameter | 33.7 m including the ambulatory (Krautheimer); 35 m (JVL). Britannica's 40 m is an outlier. | [Wiki 4th-c. domes](https://en.wikipedia.org/wiki/4th-century_Roman_domes), [JVL](https://jewishvirtuallibrary.org/the-church-of-the-holy-sepulcher) |
| Inner central space | ~19.5 m diameter | Kleinbauer, via the same Wikipedia article |
| Dome span | ~21 m | Grupico, same |
| Supports | 12 columns in four groups of three, plus 3 pairs of piers (north, south, east), with the entrance between the eastern pair: 18 supports in all. JVL alone says four pairs. | [Corps 13204](https://dig.corps-cmhl.huji.ac.il/node/13204); Kleinbauer, via Wikipedia |
| Outer wall | survives to 11 m high, 1.2 m thick; circular inside, polygonal outside on the east | Corps 13204 |
| Apses | three (north, south, west). The west one is semicircular and projects; north and south sit in square projections. Mosaic semi-domes. | same |
| Windows | three per apse and three per wall bay between apses, 1.4 m wide | same |
| Gallery | disputed: Corbo says yes; Coüasnon says the wall shows no sign of a second floor | same |
| Dome | probably timber (Smith); possibly stone (Kleinbauer); "may have had an oculus" (Krautheimer) | Wikipedia, as above |
| Clerestory | shown on the 6th–7th-century Monza ampullae | same |

- The tomb sat west of the centre, in a round space 3.5 m across (Corps 13204).
- To model: a 34 m drum about 11–14 m tall with three apses and a ring of ~4–5 m openings, an inner ring of 18 supports, a clerestory drum, and a ~21 m dome. Crown height about 30–35 m is my estimate and should be labelled as one.
- I found no source for a **conical** roof. Treat it as a hypothesis, or use a low timber dome sheathed in lead.
- The Madaba Map draws the rotunda as a gold semicircle ([BAS](https://library.biblicalarchaeology.org/sidebar/understanding-the-madaba-map/)).

**Reference images**
- Coüasnon isometric of the Anastasis: https://collections.lib.utah.edu/ark:/87278/s65j0s03
- Madaba Jerusalem, close-up: https://commons.wikimedia.org/wiki/File:Madaba_map_Jerusalem_1377.jpg
- Churches in Jerusalem as figured in the Madaba Map: https://commons.wikimedia.org/wiki/File:Churches_in_Jerusalem_as_Figured_in_the_Madaba_Map.pdf
- MIT Dome, Anastasis rotunda: https://dome.mit.edu/handle/1721.3/23237
- Do **not** use `File:Holy Sepulchre after Constantine IX Monomachos.png`. It shows the building after 1048.

---

## 2. The Nea Church (New Church of the Theotokos, dedicated 20 November 543)

**Where it sits**
- Wikipedia gives 31°46′24.3″N 35°13′53.64″E ([Wikipedia](https://en.wikipedia.org/wiki/Nea_Church)).
- The OSM `way/292083145` is only a fragment, about 19 × 19 m at x −283…−264, z 449…468. Treat it as the east end. The apse is on a school property in the Jewish Quarter ([Emek Shaveh](https://emekshaveh.org/en/the-nea-church/)).
- The church faces east. Its atrium is on the west, on the Cardo (now Habad Street, `way/44376195`, x ≈ −431…−454, z 263…553).
- The south-east corner lies outside the Ottoman wall (B'nai B'rith garden). The north-east corner is near Batei Mahase (Emek Shaveh).
- Terrain falls from ~763 m at the north-west to ~730 m at the south-east. That ~30 m drop is why Procopius describes a built-up substructure. Let the platform stand proud of the ground there.

**Length conflict**
- 146.5 × 57.8 m including atrium and narthex ([Corps CMHL 2564](https://dig.corps-cmhl.huji.ac.il/rep_church_full/2564)).
- 147 × 58 m ([Emek Shaveh](https://emekshaveh.org/en/the-nea-church/)).
- 480 × 190 ft ([BAS](https://www.biblicalarchaeology.org/daily/biblical-sites-places/jerusalem/who-built-the-nea-church-and-the-cardo-in-jerusalem/)).
- 115 × 57 m ([JVL](https://jewishvirtuallibrary.org/jsource/Archaeology/Nea.html)).
- The *Commemoratorium* (c. 808) gives 74 m long, 57.72 m wide outside and 51.8 m inside, without atrium and narthex (Gutfeld, via Corps 2564).

**Recommended breakdown (adds to 146.5 m)**

| Part | Value | Source |
|---|---|---|
| Atrium | 28 × 52 m, a peristyle court paved in red limestone and marble | Corps 2564 |
| Doors from the Cardo | centre 8 m, two sides 5 m each | Corps 2564 |
| Narthex | 10.5 × 52 m, marble floor | Corps 2564 |
| Church body | ~108 m long (the remainder), 57.8 m wide outside | derived |
| Interior | nave plus aisles. Two column rows were found; Avigad and Tsafrir think four were needed to carry the roof. | [Wikipedia](https://en.wikipedia.org/wiki/Nea_Church), JVL |
| Galleries | over both aisles | Corps 2564 |
| Side walls | very thick; one preserved stretch of the north wall is 2.75 m | Corps 2564 |
| East wall | 6.5 m thick | JVL |
| Central apse | external and polygonal, chord ~10 m, depth ~7.5 m | Corps 2564 |
| Side apses | internal, chord 5 m, depth 2.5 m, in rooms at the ends of the aisles | Corps 2564 |
| Roof | timber and tiles; Procopius says the beams were cedars of exceptional height | Corps 2564; [Procopius V.6](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Procopius/Buildings/5*.html) |
| Columns | "resemble flames in colour"; two huge columns before the door | Procopius V.6 |
| Cistern under the south-east | 33 × 17 m, vaulted, on piers 5 × 3.5 m and 10 m high, thick plaster lining | JVL |
| Vaults | six massive vaults carry the south-east section | BAS |
| Cistern inscription | Justinian's building tablet, dated 543 | Wikipedia |

- Height has no source. Scale it from the Martyrium's 22 m nave: a nave of about 25 m with aisles of about 13–15 m is my estimate.
- Procopius (V.6.25) also mentions two semicircular exedrae facing each other across the street, opposite two hospices. These are worth adding as a backdrop.

**Reference images**
- https://commons.wikimedia.org/wiki/File:The_Nea_Church_in_Madaba_map.jpg
- https://commons.wikimedia.org/wiki/File:Nea_Church_marked_Madaba_Map.jpg
- https://commons.wikimedia.org/wiki/File:The_Nea_Church_IMG_0047.JPG (surviving vaults)

---

## 3. Cardo Maximus

**Cross-section** (Avigad 1984, via [Wikipedia](https://en.wikipedia.org/wiki/Cardo) and [JVL](https://jewishvirtuallibrary.org/jsource/Archaeology/Nea.html))
- 22.5 m wide overall: a **12 m** central roadway open to the sky, with a covered portico about **5 m** wide on each side.
- Columns are monoliths on simple Attic bases with Byzantine-style Corinthian capitals, **5 m** tall including base and capital, spaced **5.77 m** apart.
- Profiles and capitals vary slightly from column to column.
- Portico roofs are timber beams, probably with ceramic tiles. The Madaba Map shows them red.
- The east side has an arcade of large arches on ashlar piers, with shops behind.
- The west side has shops in its southern part and, elsewhere, a **6 m** rock scarp.
- Paving is well-dressed slabs in parallel rows, now about 4 m below today's street.
- 200 m have been excavated in the Jewish Quarter.

**Route in the scene**
- Northern (Roman) part: Damascus Gate south along Beit HaBad / Suq Khan ez-Zeit (x ≈ −427…−440, z −332…−51).
- Southern (Byzantine) part: HaCardo (`way/123231486`, x −410…−423, z −8…335), then Habad Street (x −431…−454, z 263…553) on to the Nea and Zion Gate.
- Bearing is about 0–4°, effectively north–south.
- The southern part sits directly on bedrock with no earlier Roman level, which supports a Justinianic date. Gutfeld reads it as a processional route from the Nea to the Holy Sepulchre ([BAS](https://www.biblicalarchaeology.org/daily/biblical-sites-places/jerusalem/who-built-the-nea-church-and-the-cardo-in-jerusalem/)).
- On the Madaba Map, the street runs from an oval plaza inside the north gate. The plaza holds a single tall column, which is why Damascus Gate is called Bab el-'Amud, "Gate of the Column" ([BAS](https://library.biblicalarchaeology.org/sidebar/understanding-the-madaba-map/)).
- The column's height is not sourced. Something like 15–20 m with no statue fits the description (the statue was probably gone by the 6th century).
- The Holy Sepulchre steps break the west colonnade.

**Reference images**
- https://commons.wikimedia.org/wiki/File:ByzantineStoa_Jerusalem.jpg
- https://commons.wikimedia.org/wiki/File:Artist%27s_reconstruction_of_life_in_a_Roman_cardo_of_Jerusalem_during_the_Aelia_Capitolina_period_(15607472376).jpg

---

## 4. Golden Gate / Bab al-Rahma

**Where it sits**
- OSM `way/291836693`: x 146…174, z −104…−85.
- Ground about 734 m outside. The platform is about 747 m.
- Wikidata gives 31.77889, 35.23694 and a height of 11.5 m ([Wikidata Q1367167](https://www.wikidata.org/wiki/Q1367167)).

**Dimensions** ([Wikipedia](https://en.wikipedia.org/wiki/Golden_Gate_(Jerusalem)), [Madain](https://madainproject.com/golden_gate_jerusalem))
- Gatehouse 24 × 17 m outside.
- Vestibule 20.37 × 10.50 m inside.
- Two east doorways, each 3.90 m wide.
- The east facade projects 2 m beyond the wall.

**Facade.** Two semicircular arches, each with a decorated frieze, separated by a column. For a Byzantine-era look, model them **open**: the Ottomans blocked them in 1541.

**Interior and roof (two layers, both true)**
- Inside, four columns and two pilasters divide the hall into two aisles under **six shallow elliptical domes**.
- On the roof, **two** domes show, over an upper room.
- The roof domes are low, stone-built and lime-washed or stone-coloured. Their exact size is not sourced.

**Dating**
- Some date it to about 520 under Justinian. Others say c. 680–710, by Byzantine craftsmen working for the Umayyads. Hamilton, Sharon, Ben-Dov and Wilkinson argue the 7th–8th century.
- No excavation is allowed, so the question is still open.
- Including it in the Byzantine chapter is a sourcing choice, not a settled fact. `landmarks.json`'s note already says so.

**Reference images**
- https://madainproject.com/content/media/collect/golden_gate_47889.jpg
- https://madainproject.com/content/media/collect/golden_gate_93729.jpg
- https://madainproject.com/content/media/collect/holyland_model_003838.jpg
- https://commons.wikimedia.org/wiki/Category:Golden_Gate_(Jerusalem)

---

## 5. Backdrop: Holy Zion and the Madaba Map

**Holy Zion (Hagia Sion)** ([Corps CMHL 2559](https://dig.corps-cmhl.huji.ac.il/node/2559))
- About 55 m east–west by ~27 m (one reconstruction). The *Commemoratorium* gives 39 × 26 dexters, about 57.9 × 38.6 m.
- Five aisles: four rows of eight columns. Three apses. Faces east.
- Roofed "not with tiles but with lead".
- On Mount Zion, south of the Cardo's end.
- The Madaba Map shows it as a large red-roofed building with yellow gates.

**Madaba Map key, c. 542–570** ([Wikipedia](https://en.wikipedia.org/wiki/Madaba_Map), [BAS](https://library.biblicalarchaeology.org/sidebar/understanding-the-madaba-map/))
- Red roofs mark churches; yellow or grey mark public buildings and palaces.
- The city is drawn as an oval wall with towers.
- It shows Damascus, Lions', Golden, Zion and Jaffa Gates, the Tower of David, the Holy Sepulchre (upside down), the Nea and Holy Zion.

---

## 6. Colours (my estimates, uncited)

| Material | Hex |
|---|---|
| Jerusalem limestone (meleke, weathered) | `#D9CBAE` |
| Fresh ashlar, sunlit | `#E6DBC3` |
| Proconnesian or white marble columns | `#E9E6DF` |
| Nea "flame-coloured" columns (red or pink local stone) | `#B5694C` |
| Weathered lead roof | `#8C9196` |
| Fresh lead | `#A7ADB3` |
| Red terracotta tiles (Cardo, Nea) | `#A44A2F` |
| Gilding (Madaba-style rotunda dome) | `#C9A44C` |
| Lime-washed dome | `#E8E2D4` |
| Courtyard paving | `#CFC3A8` |

The sources that settle which material goes where: lead on the Martyrium (Eus. 3.36) and on Holy Zion; tiles on the Nea (Corps) and the Cardo porticoes (JVL, "probably"); polished stone walls (Eus. 3.36).

---

## 7. What most sells realism for this era (ranked)

1. **No Dome of the Rock on the Temple Mount.** It was completed around 691–692 ([Wikipedia](https://en.wikipedia.org/wiki/Dome_of_the_Rock)), so the mount should be an empty, ruined platform. All the monumental building is on the western hill. Before 691, this single change identifies the era better than any detail.
2. **Two great basilicas on one north–south street.** The Holy Sepulchre group on the west hill and the Nea in the south, joined by the 1.1 km colonnaded Cardo with its red portico roofs. That is the Madaba Map's composition, and it reads well from 300 m.
3. **Basilica sections, done right.** A tall clerestory nave (~22–25 m) over lower lean-to aisles, with the roof material split as sourced: grey lead on the Holy Sepulchre and Holy Zion, red tiles on the Nea.
4. **The Anastasis drum and dome**, set west of the Martyrium, with the open Triportico and Golgotha rock between them. The rotunda's height is the main uncertainty.
5. **The rhythm of the Cardo colonnade**: 5 m columns at 5.77 m spacing, a 12 m open roadway, and shadowed porticoes. Instance one column mesh.
6. **The Nea's substructure** rising out of the falling ground in the south-east (~30 m drop), with vaulted arches visible.
7. **The open twin arches of the Golden Gate** and its two low roof domes.
8. **The column plaza at Damascus Gate.**
9. **Close-up only**: gilded coffers and mosaic apse semi-domes, seen through doors.

Things I didn't check:
- Gibson and Taylor's and Biddle's own measurements. Their monographs aren't online, so Holy Sepulchre figures come through Corps CMHL, Eusebius, the JVL and Krautheimer, Kleinbauer and Grupico via Wikipedia.
- bible-walks.com didn't resolve, so it isn't used.
- The Nea's exact placement on the ground: the OSM fragment is only about 19 m across, so check where the ~108 m church body lands against the Ottoman south wall before committing to it.

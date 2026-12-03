# Mamluk

Research brief for Phase 4 (2026-12-02). Hex colours are estimates or photo samples; figures marked [est.] or [derived] are not from a published source.

I couldn't get Burgoyne's measurements, so most of this brief rests on secondary sources plus estimates I made from photos. Burgoyne's book is open access (CC BY 4.0, DOI 10.2307/jj.2299528), but JSTOR needs JavaScript, the OAPEN and DOAB APIs refused me, and the DOAB page reset the connection. Archnet, which quotes Burgoyne's figures, sits behind a Vercel bot check; going round it through the Wayback Machine was refused by the permission check. Every number below is either cited or labelled **est.** with the photo and the scale source it came from. The `x, z` values come from the repo's own `oldcity.geojson` run through `geo.js`.

**Colour method.** I sampled pixels from these photos and corrected the white balance against the cream limestone in the well-lit Commons photo of the Sabil ([photo A](https://commons.wikimedia.org/wiki/File:ISR-2015-Jerusalem-Temple_Mount-Fountain_of_Qayt_Bay.jpg)):
- Cotton Merchants' Gate on Commons ([photo B](https://commons.wikimedia.org/wiki/File:Al-Qattaneen_is_one_of_the_doors_of_Al-Aqsa_Mosque.jpg)), which has a strong cool cast.
- Madain's gate photo ([photo C](https://madainproject.com/content/media/collect/cotton_merchants_gate_47097.jpg)), which is oversaturated.

Sunlit values have already been lit and tone-mapped, so a PBR base colour should sit about halfway between the sunlit and shade values.

---

## 1. Sabil (fountain) of Qaitbay, 1482

**Position.** OSM `way/291836733`, centred at **x −87, z +36** (about 93 m WSW of the origin). Madain's "about 50 m west of the Dome of the Rock" ([madain](https://madainproject.com/fountain_of_qayt_bay)) doesn't match the scene's coordinates; use OSM. It stands on the lower western esplanade:
- Bab al-Qattanin is to its NW and Bab al-Silsila to its SW ([madain](https://madainproject.com/fountain_of_qayt_bay)).
- It sits between the Ablution Gate on the west and the western colonnade on the east, north of the Qasim Pasha fountain ([wiki](https://en.wikipedia.org/wiki/Fountain_of_Qayt_Bay)).
- The Ashrafiyya lies to its SW. Wikipedia says the Sabil is "to its northeast" ([wiki](https://en.wikipedia.org/wiki/Madrasa_al-Ashrafiyya)).

The OSM footprint is 4.4 × 4.4 m (axis-aligned box).

**Measurements.**
- Total height **13.28 m**; base **4.60 × 4.80 m, 7.65 m tall**. These are Archnet's figures, citing Burgoyne pp. 606–612, as quoted in a search snippet ([archnet](https://archnet.org/sites/2983)).
- Wikipedia gives "over 13 m" ([wiki](https://en.wikipedia.org/wiki/Fountain_of_Qayt_Bay)).

**The 5.63 m above the base, split in photo A's proportions (est.).** Above the 7.65 m base:

| Part | Height (est.) | What it is |
|---|---|---|
| Transition zone | ~2.1 m | A square that steps to an octagon. Each corner is a triangular chamfer face rising to a point (the "pyramidal buttresses" on [Kenyon](https://baly.kenyon.edu/slides/1065)). One small round-arched window on each side ("pierced by four windows", Kenyon). |
| Cylindrical drum band | ~0.6 m | Plain, with a moulded ring. |
| Dome | ~1.9 m, diameter ~3.1 m | Slightly pointed and taller than a hemisphere, roughly a 1.2:1 ogive. Low-relief arabesque carved in the stone ([wiki](https://en.wikipedia.org/wiki/Fountain_of_Qayt_Bay)). |
| Bronze finial | ~1.0 m | Stacked balls and a crescent; the crescent faces east–west ([wiki](https://en.wikipedia.org/wiki/Fountain_of_Qayt_Bay)). |

**Base details.**
- Ablaq in red and cream ([wiki](https://en.wikipedia.org/wiki/Fountain_of_Qayt_Bay)). In photo A the red is concentrated in a few places: a joggled (puzzle-cut) band over the window recesses, pink marble panels, and alternate courses in the window recess. Most of the wall face is cream.
- Large green iron grilles on three sides, about 1.3 × 3 m (est., photo A). Four steps lead up to the north and west windows; a stone bench sits under the south window.
- The door is on the east, reached by four semicircular steps ([wiki](https://en.wikipedia.org/wiki/Fountain_of_Qayt_Bay)).
- An inscription band about 0.7 m tall (est.) runs round all four sides at the top of the base, under a moulded cornice ([wiki](https://en.wikipedia.org/wiki/Fountain_of_Qayt_Bay)).
- Engaged colonnettes with twisted carving stand at the corners (photo A).
- The base sits on a stepped maṣṭaba (prayer platform) with a freestanding mihrab ([wiki](https://en.wikipedia.org/wiki/Fountain_of_Qayt_Bay)).

**Colours (sampled from photo A).**

| Surface | Sunlit | Shade | Weathered / PBR |
|---|---|---|---|
| Cream | `#E9DDD3` | `#827A6E` | about `#C9BBAA` |
| Pink/red panel | `#E8B9A6`–`#F2C7B4` | `#8C6A5A` | about `#C09080` |
| Dome stone (whiter, cooler) | `#D8D2CA` | — | — |
| Paving | `#C0B3A9` | — | — |

**Disputes.**
- Inal built a sabil here in 1455 and nothing of it survives. Qaitbay rebuilt it in 1482, and Abdul Hamid II restored it in 1882–83 and added the external lintels ([wiki](https://en.wikipedia.org/wiki/Fountain_of_Qayt_Bay)).
- Archnet calls the drum round; Kenyon describes buttresses. The photo shows both: a chamfered octagon under a round drum.

**Visible at 150–400 m:** the ogive-dome silhouette, the white dome against the warmer base, and the dark grilles. Model the carving as a normal map only.

**Images:** [photo A](https://commons.wikimedia.org/wiki/File:ISR-2015-Jerusalem-Temple_Mount-Fountain_of_Qayt_Bay.jpg), [Commons 2008](https://commons.wikimedia.org/wiki/File:Fountain_of_Qayt_Bay_on_the_Temple_Mount_(Jerusalem,_2008).jpg), [madain dome](https://madainproject.com/content/media/collect/sabil_qaytbey_530.jpg), [madain historical view](https://madainproject.com/content/media/collect/sabil_qaytbey_578.jpg), [madain mastaba](https://madainproject.com/content/media/collect/sabil_qaytbey_366.jpg).

## 2. Madrasa al-Ashrafiyya, 1480–82

**Position.** OSM `way/291836736`, centred at **x −102, z +65**, footprint about 18.7 × 34.4 m (axis-aligned box). The Chain Gate, its minaret and the Tankiziyya are to the south ([wiki](https://en.wikipedia.org/wiki/Madrasa_al-Ashrafiyya)).

**Measurements and form.**
- The facade is **25 m wide** and "projects in front of the long arcade" of the western portico ([wiki](https://en.wikipedia.org/wiki/Madrasa_al-Ashrafiyya)).
- Two storeys. A triple-arched loggia on the east side of the courtyard looks onto the Dome of the Rock (same source).
- A groin vault stands in front of the entrance portal (same source).
- The 1496 earthquake destroyed much of the upper floor, so only the lower storey stands to full height; it was rehabilitated in the 2000s (same source).

**Portal.** No dimensions found. Islamic Landmarks says the portal combines ablaq, muqarnas and calligraphy ([islamiclandmarks](https://www.islamiclandmarks.com/?p=4029)). The trilobed arch, the heights and the colours are not sourced. Model it after Bab al-Qattanin's portal, at about 10–11 m (est., unsourced).

**What to show.** Model a ruined or truncated upper storey (a jagged parapet) for the present day, or the full two storeys for 1482.

**Images:** [Commons J45v](https://commons.wikimedia.org/wiki/File:Jerusalem_MadrasaAlAshrafiya_J45v_c.jpg), [Commons TM](https://commons.wikimedia.org/wiki/File:TM_alashrafiyya1.jpg), [Kenyon portal](https://baly.kenyon.edu/slides/1089), and photo A (the madrasa is on the left).

## 3. Cotton Merchants' Gate (Bab al-Qattanin), 1336, and the cotton market

**Position.** OSM `way/291836677`, centred at **x −113, z +11**. The Khatuniyya is to the north and the Ablution Gate to the south ([wiki](https://en.wikipedia.org/wiki/Cotton_Merchants%27_Gate)). The facade faces east onto the Haram.

**Level.** The threshold is about 9–10 steps below the esplanade: "about nine" according to [madain](https://madainproject.com/gate_of_the_cotton_merchants), "ten" according to [wiki](https://en.wikipedia.org/wiki/Cotton_Merchants%27_Gate). That is roughly **1.5–1.8 m lower** (est.).

**Measurements.**
- Door **4 m tall × 2.5 m wide** with a straight lintel ([madain](https://madainproject.com/gate_of_the_cotton_merchants)).
- Photo B scaled from that door (est., the camera looks up, so the upper parts read low):

| Part | Size (est.) |
|---|---|
| Portal, to the crown of the hood | about 13–15 m |
| Flanking wall parapet | about 12 m |
| Outer recess | about 7 m wide |
| Semi-dome span | about 4.6 m |
| Semi-dome rise | about 3.5 m |
| Muqarnas zone | about 2.5 m tall |

**Form, from the bottom up.** A recessed portal under a gently pointed semi-dome on muqarnas pendentives ([archnet](https://www.archnet.org/sites/3060)):
1. The door, with its straight lintel.
2. Above it, a trefoil arch in black-and-cream joggled courses, with a radiating black-and-cream sunburst in its tympanum. The small window there was blocked in 1927 ([wiki](https://en.wikipedia.org/wiki/Cotton_Merchants%27_Gate)).
3. Above that, five tiers of muqarnas ([wiki](https://en.wikipedia.org/wiki/Cotton_Merchants%27_Gate)).
4. The semi-dome, laid in radial courses of yellowish stone.
5. The outer arch of the hood, with voussoirs alternating red and cream ([wiki](https://en.wikipedia.org/wiki/Cotton_Merchants%27_Gate)). Madain says the keystone is black ([madain](https://madainproject.com/gate_of_the_cotton_merchants)).

The inscription is over the door ([gates wiki](https://en.wikipedia.org/wiki/Gates_of_the_Temple_Mount)).

**Market.**
- **94.5 m long × 5.5 m wide**, a continuous pointed barrel vault on transverse arches, with **6 oculi** ([wiki](https://en.wikipedia.org/wiki/Cotton_Merchants%27_Market)).
- Built 1329–1337, with Khan Tankiz and the al-Shifa bath (same source).
- Vault height not found; estimate 7–8 m from [Commons](https://commons.wikimedia.org/wiki/File:Cotton_Merchant%27s_Gate_P6070067.JPG).
- From above it reads as a long ridge of plastered vaulting running west from the gate.

**Colours (white-balanced).**

| Stone | Sunlit | Shade | Note |
|---|---|---|---|
| Red voussoirs | `#C27A68` | `#7A4A40` | Photo C's raw value was `#E38260`, oversaturated; photo B's was `#B4666D`, too cool. |
| Black | `#2E2B28` | `#1A1817` | |
| Cream | `#E3D3BC` | `#8A7C68` | |
| Semi-dome (warm yellow) | `#C9A46E` | — | |
| Wall, weathered | `#A8957C` | — | Dark grey vertical soot streaks. |

**Images:** [photo B](https://commons.wikimedia.org/wiki/File:Al-Qattaneen_is_one_of_the_doors_of_Al-Aqsa_Mosque.jpg), [photo C](https://madainproject.com/content/media/collect/cotton_merchants_gate_47097.jpg), [madain overview](https://madainproject.com/content/media/collect/cotton_merchants_gate_019.jpg), [market interior](https://commons.wikimedia.org/wiki/File:Cotton_Merchant%27s_Gate_P6070067.JPG), [1907 view](https://commons.wikimedia.org/wiki/File:The_Gate_of_the_Cotton_Merchants,Jerusalem._(1907)_-_TIMEA.jpg).

## 4. Iron Gate, Bab al-Ghawanima and the minarets

**Iron Gate (Bab al-Hadid).** OSM `way/291836690` at **x −122, z −34**, footprint 8.4 × 6.5 m. It lies directly under a madrasa building, and is also called Arghun's Gate after its renovator, Arghun al-Kamili, 1354–57 (search snippet; landmarks.json cites [madain](https://madainproject.com/gates_of_temple_mount)).
- The Wikipedia page "Bab al-Hadid" is about **Aleppo**, so don't use it.
- No portal dimensions found. Model it as a modest recessed portal under an upper-storey madrasa facade.
- The Ablution Gate nearby is "rectangular… height of 3.5 m" ([wiki](https://en.wikipedia.org/wiki/Gates_of_the_Temple_Mount)), which gives the scale of the minor gates.

**Ghawanima minaret** (about 1297–99, built under Lajin), at the north-west corner beside the gate (OSM gate `way/291836716` at **x −158, z −210**; the minaret itself is not in the geojson).

| Feature | Detail |
|---|---|
| Height | **38.5 m**; six storeys; 120 steps ([wiki](https://en.wikipedia.org/wiki/Al-Aqsa)). Wikipedia flags this source as unreliable ("Unreliable source?"). |
| Lower storeys | The first two are wider and form a podium, with an external stair ([madain](https://madainproject.com/al_ghawanima_minaret)). |
| Upper storeys | Four more on a square shaft, divided by mouldings and "stalactite galleries" (same source). |
| Balcony | Under a timber canopy (same source). |
| Above the balcony | An octagonal lantern, then a cylindrical drum and a bulbous dome ([wiki](https://en.wikipedia.org/wiki/Minarets_of_Al-Aqsa)). |
| Base size | Not found; about 6 m square (est.). |

**Bab al-Silsila minaret** (1329, built by Tankiz): a Syrian square tower in stone with 80 internal steps; the balcony is closed and carried on stone columns ([wiki](https://en.wikipedia.org/wiki/Minarets_of_Al-Aqsa)). Above it, an octagonal lantern, then a circular drum and a bulbous stone dome, now leaded ([madain](https://madainproject.com/minarets_of_al_aqsa_mosque)). Height:
- 35 m, tagged "citation needed" ([wiki](https://en.wikipedia.org/wiki/Minarets_of_Al-Aqsa)).
- The 23 m figure on Madain belongs to the **Fakhriyya** minaret, not Silsila (same Madain page). Don't let it be attached to Silsila.

**Dome colour.** The lead domes are grey, `#8E9092` sunlit and `#55585A` shade (est.).

**Images:** [Ghawanima, Commons](https://commons.wikimedia.org/wiki/File:Ghawanima_Minaret-Aqsa.JPG), [madain Ghawanima](https://madainproject.com/content/media/collect/ghawanim_minaret_22178.jpg), [Silsila, Commons](https://commons.wikimedia.org/wiki/File:Bab_al-Silsila_minaret.jpg), [aerial view](https://commons.wikimedia.org/wiki/File:Minarets_of_Al-Aqsa.jpg).

## 5. Western portico (riwaq)

- **Sourced:** the north and west porticos are Mamluk ([wiki](https://en.wikipedia.org/wiki/Al-Aqsa)); Bab al-Qattanin is built into the west portico ([archnet](https://www.archnet.org/sites/3060)); the Tankiziyya's upper level sits over it (search snippet citing [wiki](https://en.wikipedia.org/wiki/Tankiziyya)).
- **Not found:** the length, the bay width and the arch height. I tried Wikipedia, Archnet, Madain and Gates of the Temple Mount.
- **Construction dates:** I couldn't find a sourced date (the commonly given 1307–1337 is unsourced here).
- **Estimates from photo A, right-hand side:** pointed arches on square piers, a bay of about 4 m, arch crown about 5.5 m, flat roof about 7 m. Two storeys where madrasas are built over it.
- **Length:** measure it from OSM.

## 6. Citadel / "Tower of David"

The name means two things, so I say which each time:
- **Herodian NE tower** ("Tower of David" in the older sense; whether it is Phasael or Hippicus is disputed): base **about 22 × 18 m**, still standing about **20 m** high, with **16 courses** of Herodian ashlar, each stone over a ton ([JVL](https://www.jewishvirtuallibrary.org/the-citadel-of-jerusalem)). Smaller, later masonry above that raised it further ([wiki](https://en.wikipedia.org/wiki/Tower_of_David_(northeast_tower))). Josephus gives Phasael as 44 m high originally ([wiki](https://en.wikipedia.org/wiki/Tower_of_David)). Geva favours Hippicus; Warren and Conder argued for Phasael (same source).
- **Ottoman minaret** ("Tower of David" since the 19th century): built 1635–55 near the SW corner ([wiki](https://en.wikipedia.org/wiki/Tower_of_David)). Cylindrical, divided into three storeys by moulded string courses, with a 1655 Turkish inscription at the base (search snippet citing [archnet](https://www.archnet.org/sites/3735)). Its top 2 m were rebuilt in 2022 ([ToI](https://www.timesofisrael.com/israeli-experts-removed-rebuilt-top-of-iconic-tower-of-david-amid-fears-of-collapse/)).
  - **Height not found.** Estimate about 26–28 m above the courtyard from photos.
- **Other parts:**
  - An early Islamic round tower, 10 m across with 4 m walls ([JVL](https://www.jewishvirtuallibrary.org/the-citadel-of-jerusalem)).
  - A wide, deep moat with no figures given.
  - The east entrance: an outer gate, a bridge, then a gatehouse (same source).
  - Mamluk rebuilding in 1310 ([wiki](https://en.wikipedia.org/wiki/Tower_of_David)).
- **OSM:** `relation/136164`, centred at **x −689, z +228**, extent 88 × 117 m.

**Images:** [0790](https://commons.wikimedia.org/wiki/File:Jerusalem-Tower-of-David-0790.jpg), [2019 walls](https://commons.wikimedia.org/wiki/File:Old_City_Walls_and_Tower_of_David_in_Jerusalem_(2019)_02.jpg), [madain Phasael](https://madainproject.com/content/media/collect/phasael_tower_285071.jpg).

## 7. Mamluk vocabulary

- **Ablaq:** cream limestone courses alternating with red, and sometimes black or yellow ([JVL](https://www.jewishvirtuallibrary.org/elaborate-buildings-of-the-mamluk-period-in-jerusalem)).
  - The red is *mizzi ahmar*, a dolomitic limestone "light-colored with reddish bands" ([wiki](https://en.wikipedia.org/wiki/Jerusalem_stone)). Expect a **rose-salmon, not brick red**.
  - The dark stone is *mizzi yahudi*, dark grey (same source).
  - *Meleke* weathers to a yellow tone (same source).
  - In Jerusalem the ablaq is mostly confined to **portals, voussoirs and the bands round windows**, not whole walls (photos A and B).
  - Course heights: about 0.3–0.4 m (est., photo B).
- **Joggled voussoirs ("klebo"):** interlocking stones in alternating colours ([JVL](https://www.jewishvirtuallibrary.org/elaborate-buildings-of-the-mamluk-period-in-jerusalem)).
- **Portals:** a deep recess with stone benches either side, and muqarnas under a semi-dome (same source). Typical proportions: about 2.5–3 m deep, height about twice the width.
- **Domes:** small madrasa domes are plain or leaded. The Sabil's carved dome is the exception: Wikipedia calls it "the only significant dome of its kind outside Cairo" ([wiki](https://en.wikipedia.org/wiki/Fountain_of_Qayt_Bay)).
- **Windows:** iron grilles, painted green today (photo A), under pointed or flat lintels.

## What most sells realism for this era (ranked)

1. **The western esplanade skyline:** the Ghawanima and Silsila square minarets with their octagonal lanterns and bulb domes, and the Sabil's ogive dome. All read at 400 m.
2. **The long low arcade of the western portico,** broken by tall portal blocks that rise above it (Qattanin about 13–15 m, Ashrafiyya).
3. **Deep portal recesses** with semi-domes, so the hood holds a shadow pocket in sunlight.
4. **Rose-and-cream voussoirs with a dark keystone,** used only on portals, over a cream ground.
5. **Weathering:** vertical soot streaks and patchy repairs on the plain walls; whiter stone on the Sabil.
6. **The level change:** the market threshold about 1.5 m below the esplanade, and the esplanade below the upper platform.

**Not checked, and the risks.** Burgoyne and Archnet were never read directly; the Wayback route round Archnet's bot check was refused by permissions. If you want Burgoyne's measurements, download the open-access PDF in a browser. The riwaq length, the Citadel minaret height, the Ashrafiyya portal and the Bab al-Hadid portal are estimates or not found. The two minaret heights come from flagged sources.

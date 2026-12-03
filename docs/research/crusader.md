# Crusader

Research brief for Phase 4 (2026-12-02). Hex colours are estimates or photo samples; figures marked [est.] or [derived] are not from a published source.

I found published numbers for most of the parts you'll model, but three of the most-wanted heights aren't published anywhere I could reach:

- **Holy Sepulchre rotunda dome:** no apex height above ground.
- **Holy Sepulchre facade:** no cornice height.
- **St James:** no dome height or shape.

Where there was no source, I scaled the figure from a photo or measured it on your OpenStreetMap (OSM) footprints. Each one is marked **[est.]** with the image or way it came from. All colour hexes are **sampled** from the Commons photos named, so they depend on that camera's white balance.

Sources used repeatedly (cited by short tag):
- **[Boase]**: T.S.R. Boase, "Ecclesiastical Art in the Crusader States", *A History of the Crusades* vol. IV, pp. 76–95. https://asset.library.wisc.edu/1711.dl/7IFRJ4NMAHJ2S8Y/E/file-34136.pdf
- **[WP-HS]**: https://en.wikipedia.org/wiki/Church_of_the_Holy_Sepulchre
- **[Madain]**: https://madainproject.com/architecture_of_the_church_of_the_holy_sepulchre
- **[Unifi]**: the Florence history of the Holy Sepulchre surveys, https://flore.unifi.it/retrieve/e398c37e-fbf3-179a-e053-3705fe0a4cff/Surveys%20of%20the%20HS_pp124-173_compressed.pdf
- **OSM footprints**: measured from your cached `data/build/cache/overpass.json` using the same projection as `geo.js`. Ground heights come from the `terrain.json` grid nearest each footprint's centre.

---

## 1. Church of the Holy Sepulchre (as it stands)

**Location and orientation:** OSM way 1022672085 (https://www.openstreetmap.org/way/1022672085). Its centre is at about x −537, z −26. The smallest box around it is **103.5 × 76.3 m**, long side roughly east–west, area 5,755 m². The terrain grid gives **772 m** there. That grid is coarse, so set the parvis level by eye against the streets around it.
- The rotunda is at the west end, the Katholikon crossing in the middle and the apse with its ambulatory at the east.
- The main facade faces **south** onto the parvis, the courtyard in front of the entrance.

**Parvis:** about **20 m** per side, about **430 m²** [Madain]. It is paved in pale limestone, sampled **#c1b9aa** from the aerial photo (https://commons.wikimedia.org/wiki/File:Church_of_the_Holy_Sepulchre_-_Ilan_Arad.jpg).
- East and west sides are lined by chapels. The south side had an 11th-century colonnade, of which "only one pillar survives" [Boase p.78].

**South facade (Crusader, consecrated 15 July 1149 [Boase p.78]):**
- **Layout [Boase p.78]:** two roughly equal storeys "defined by great carved cornices".
  - Lower storey: two arched doorways.
  - Upper storey: "similar arches enclose two windows".
  - The hood mouldings over those arches continue sideways as string courses, which frame a smaller window on each side. The western one is "blocked by the bell tower".
  - The central cornice steps at right angles to follow the string courses.
- **Arches:** pointed, but only "slightly pointed" [Boase p.78]. Each doorway has stepped arches with heavy moulding (thick rolls of carved stone around the arch) over clusters of marble colonnettes, small columns, on each side (photos below).
- **Blocked portal:** the right-hand (east) doorway is bricked up; only the left one is used [WP-HS].
- **Lintels and tympana:** the original carved lintels are in the Rockefeller Museum, and the mosaics in the tympana, the panels inside the arches, are gone [WP-HS]. Model them as plain recessed panels.
- **East side:** the facade was never symmetrical. A stair on the east goes up to the porch of the Calvary chapel, with the chapel of St Mary of Egypt below it [Boase p.79].
- **Immovable Ladder:** cedar wood [Madain]. It stands under the right-hand upper window [WP-HS], on the cornice ledge between the storeys.
- **Size [est.]:** cornice line about **17–19 m** above the parvis. The outer arch of each doorway crowns at about **8 m**, and the door opening is about **4.5 m** high. Scaled from the people in https://commons.wikimedia.org/wiki/File:Church_of_the_Holy_Sepulchre,_Jerusalem_(5704607762).jpg.
- **Roofline:** a modern steel railing runs along the top of the facade (same photo).

**Bell tower (west of the facade, cutting across its cornices):**
- **As built [Boase p.79]:** a "four-storied bell tower, crowned with a cupola", added after the first design. Al-Idrisi already mentions it in 1154.
- **Losses:** the top level collapsed in "1545" and two more storeys were lost in 1719 [WP-HS], [Madain]. The earthquake catalogue dates that collapse to **14 January 1546**: https://deadseaquake.info/EarthquakeCatalogOfTheDeadSea/Sites/Archaeo/JerusalemChurchOfTheHolySepulchre_1546CEEarthquake.html
- **The sources don't add up:** four storeys, minus one, minus two, leaves one. The tower visibly has three stages (below). Madain also calls it "almost half its original size". Read Boase's "four storeys" as the upper storeys above a tall base; that reading is mine.
- **Height:** **29 m**, attributed to custodia.org through a search summary. The site returned 403 to me, so this is **unverified**. Photos are consistent with about 25–30 m [est.].
- **What you see today** (https://commons.wikimedia.org/wiki/File:Church_of_the_Holy_Sepulchre_by_Gerd_Eichmann_(cropped).jpg and the 5704607762 photo):
  - A tall plain base.
  - A middle stage with one large blind pointed arch per face, holding small slit windows, plus a round window cut as a quatrefoil on the east face.
  - A top stage with paired round-headed openings, two per face, each split by twin colonnettes.
  - A low hipped roof of **red terracotta tile** with timber eaves, sampled **#a96b4e**.
  - Plan is square, about the facade bay width [est.].
- **Restoring the original:** add one or two more storeys of paired openings and a small cupola on top (Boase's "cupola"). Its form is undocumented, so treat it as conjecture.

**Rotunda (Anastasis) dome:**
- **History [WP-HS]:** rebuilt 1809–10 by Nikolaos Komnenos after the 1808 fire. Restored in 1868 and "made of iron ever since". Restored again 1994–97.
- **1997 work [CNEWA, https://cnewa.org/?p=30745]:** unveiled on 2 January 1997.
  - Interior: twelve gold rays from the lantern (for the Apostles), each splitting into three, on a mother-of-pearl ground with gilded stars. Cast gypsum gilded with 23.5-carat gold.
  - Lantern: re-glazed with low-transmission glass.
  - Construction: separate inner and outer domes with a gap between.
  - CNEWA says nothing about the **exterior** finish.
- **Size:** diameter **20.90 m**, height **21.05 m** (Creswell, quoted at https://en.wikipedia.org/wiki/Dome_of_the_Rock and flagged "citation needed" there). It isn't stated what that height is measured from. The Unifi survey (p.124 ff.) gives Horn's interior diameter of "71 feet", pilaster to pilaster.
- **As seen in photos:** a grey metal dome with many standing-seam ribs, a little taller than a hemisphere. It sits on a plain cylindrical stone drum that rises a few metres above the flat roofs, with an open ring at the top and a lantern carrying a small cross (Eichmann and Ilan Arad photos).
- **Colours (sampled):** lit **#626c7c** and **#5f7b93** (aerial), shaded **#565656**. It reads blue-grey, like lead or zinc. That is a judgement from photos; no source names the metal.
- **Apex height [est.]:** about 34–37 m above the rotunda floor. My reasoning: a two-level ambulatory plus clerestory (about 22–24 m) and a dome of about 10.5 m radius. I found no published figure.

**Katholikon (crossing) dome:**
- **Crusader form [Boase p.78]:** "a tall dome, carried on a drum with pointed arcading, pierced with eight pointed windows". It was ringed by a band of corbels, many carved as heads. A spiral stair ran up its face to "a small pillared cupola". It was "completely restored after earthquake damage in 1927".
- **Today:** a cylindrical stone drum with tall arched windows (sampled **#9e856d**), under a ribbed grey dome (**#838c96** lit, **#4d657b** aerial). It is crowned by a large **gilded cross**, the Golgotha Crucifix put up in 1996 [WP-HS].
- **Height:** "its height 29 meters" (Greek Patriarchate, https://en.jerusalem-patriarchate.info/the-holy-sepulcher-and-the-all-holy-church-of-the-resurrection/the-church-of-the-resurrection/), most likely measured inside.
- **Diameter (conflict):** [WP-HS] gives **19.8 m**. In the aerial photo the Katholikon dome is about **0.59×** the rotunda dome's width, which would make it about **12 m** [est.]. Treat 19.8 m as doubtful.

**Ambulatory and chevet (east end):** the roofs of the transepts and ambulatory are **flat**, "in accordance with ordinary Palestinian practice" [Boase p.78]. Model them as flat limestone terraces (**#e0d2bd**) with low walls and the curved outer wall of the apse. The Eichmann photo shows the semicircular apse wall with round-headed windows and exterior stairs.

**Chapel of St Helena and the Ethiopian rooftop monastery:**
- Deir es-Sultan is "located on the roof of the Helena Chapel", which has a stair down to the parvis (https://en.wikipedia.org/wiki/Deir_es-Sultan). Its area of about 1,800 m² is flagged "citation needed" there.
- In the Eichmann photo it is a terrace court with small cell buildings and a **cream plastered low dome** (**#d0c6ac**) on a low arcaded drum with grilled openings. That dome lets light into the chapel below.
- A separate small grey dome next to the Calvary stair is the Chapel of the Franks, described as "blue-domed" [Madain].

**Crusader-era rotunda roof:** before 1719 the rotunda had a "**truncated cone-shaped roof**" (Amico's drawing, [Unifi] p.124 ff.), not a dome. Use an open-topped timber cone for any scene earlier than 1719.

**Masonry colours (sampled):**
- Tower, sunlit: **#c4b7a4**, **#b8c1cb**.
- Tower, shade: **#7f6e61**.
- Facade, warm golden ashlar in sun: **#baa796**.
- Grey west chapel wall: **#99a0a6**.

The facade's stone is warmer and darker than the tower's.

**Scholarly disagreement:**
- Tower: 1545 or 1546, and how many storeys it had.
- Whether the facade colonnettes and the tower belong to one campaign (Boase dates the tower later).
- The Katholikon diameter.
- The source of the rotunda height (Creswell, uncited).

**Reference images:**
- Facade 2013: https://commons.wikimedia.org/wiki/File:Holy_Sepulchre_parvis_-_Facade_of_the_Holy_Sepulchre_2013.jpg
- Tower close-up: https://commons.wikimedia.org/wiki/File:Church_of_the_Holy_Sepulchre,_Jerusalem_(5704607762).jpg
- Domes and roofs: https://commons.wikimedia.org/wiki/File:Church_of_the_Holy_Sepulchre_by_Gerd_Eichmann_(cropped).jpg
- Aerial: https://commons.wikimedia.org/wiki/File:Church_of_the_Holy_Sepulchre_-_Ilan_Arad.jpg
- Historic photo (Bonfils): https://commons.wikimedia.org/wiki/File:Fac%CC%A8ade_du_St._S%C3%A9pulchre_-_Bonfils._LCCN2004669839.jpg
- 1850 view: https://commons.wikimedia.org/wiki/File:Jerusalem_HolyS_1850.jpg

---

## 2. Church of St Anne (built about 1131–1138)

**Location and size:** OSM way 126864879 (https://www.openstreetmap.org/way/126864879). Its centre is at about x 103, z −364.
- Smallest box: **37.7 × 21.3 m**, long axis roughly east–west, tilted about 24°. Terrain grid: **742 m**.
- That matches Boase's "The length is 120 feet, by 66 feet wide", which is **36.6 × 20.1 m** [Boase p.94].

**Plan [Boase pp.93–94]:**
- A nave and two aisles, three bays long; the westernmost bay is a slightly later extension.
- All arches are pointed.
- Groin-vaulted aisles and a groin-vaulted nave strengthened with cross-arches.
- **East end:** the central apse shows outside as "an irregular three-sided projection". The two aisle apses are "embedded in the end wall", so they don't show outside.
- **Crossing:** "a cupola on pendentives, supported by four equal arches", like the one at the Holy Sepulchre. It is a 19th-century restoration by Mauss and was damaged in 1967 [Boase p.93].

**West facade [Boase p.94]:**
- A central doorway, then a straight cornice, then a middle window.
- Above that, the richest piece on the building: a window with two side colonnettes, voussoirs (the wedge stones of the arch) carved with gadroons (rounded fluting), and a palmette frieze around it.
- The 1192 Arabic inscription over the door is still there ([BW-SA], https://biblewalks.com/stanna; https://en.wikipedia.org/wiki/Church_of_Saint_Anne,_Jerusalem).

**No west tower:** [BW-SA] mentions "a bell tower… added in the 19th century". The photo below shows no campanile, only a raised block at the west corner, probably a turret or bell-cote. Model a squat corner block, not a tower.

**Massing [est., scaled from https://commons.wikimedia.org/wiki/File:Church_of_St_Anne_(Jerusalem)_(05).jpg]:**
- Aisle walls about 8–9 m. Nave clerestory, the upper window wall, about 12–14 m.
- Flat or very low roofs.
- Small round-headed windows on both the aisle and clerestory levels.
- Shallow buttresses.
- Crossing: a low square tower base with a short drum and a **shallow saucer dome**, rising about 4–5 m above the nave roof. The dome's rise is about 0.3× its diameter.
- Crossing width: about 8–9 m, the nave width, estimated from the 20.1 m total width.

**Colours (sampled from the same photo):**
- Facade, sunlit: **#b6b3ab**.
- South wall, cool grey in shade: **#828d9e**.
- Dome: **#a5a6a5**, bare stone, not metal.

The wall is a visible patchwork of buff and grey blocks.

**Pool of Bethesda:** lies directly west and north-west of the church. Show it as excavated basins with the Byzantine basilica's ruins stretched over the "two water basins" [WP-SA]. Boase notes a single-naved Crusader chapel whose "apse… can still be traced over one basin" [p.94].

**Reference images:**
- https://commons.wikimedia.org/wiki/File:Church_of_St_Anne_(Jerusalem)_(05).jpg
- https://commons.wikimedia.org/wiki/File:Church_of_St_Anne_(Jerusalem)_(04)-edit.jpg
- West view: https://biblewalks.com/Photos27/StAnna2.JPG
- Aerial: https://biblewalks.com/Photos27/StAnna_google.jpg
- Excavations: https://biblewalks.com/Photos27/StAnna1.jpg

---

## 3. Armenian Cathedral of St James

**Location and size:** OSM way 265410575 (https://www.openstreetmap.org/way/265410575). Its centre is at about x −599, z 391. Smallest box: **37.0 × 28.0 m**, axis about east–west. Terrain grid: **783 m**, the highest of the five buildings.

**Structure [Boase pp.94–95]:**
- "a cupola over the crossing, built in the Arab manner on six ribs".
- Aisles the same height as the nave, so a single block with no clerestory.
- Apses "masked in a rectangular chevet", so the east end is flat outside.
- The south door has gadroons and Holy Sepulchre workmanship.
- John of Würzburg saw it complete in 1162 (https://en.wikipedia.org/wiki/Cathedral_of_Saint_James,_Jerusalem). BibleWalks' "end of the 11th century" date conflicts with that.

**Entrance and courtyard ([BW-SJ], https://biblewalks.com/stjames):**
- The Crusader front was three arches on the south, later closed.
- The entrance was moved to the west in the 17th century, with an inscription of 1488 over it.
- The courtyard is set with khachkars, carved Armenian cross-stones.
- The deep pointed-arch porch has iron gates and painted lunettes (https://commons.wikimedia.org/wiki/File:Church_of_St._James,_Jerusalem,_Israel.jpg).

**Exterior colour:** the walls are very pale, near-white limestone, **#f9f7f4** in strong sun (same photo); use about #e8e2d6 for a normal exposure.

**Dome and heights: not established.** I found no photo or text giving the exterior dome form or any height. Don't default to the conical Armenian cap. Boase's six-rib cupola suggests a low dome on a short drum, but check a roof-level photo first. A safe placeholder [est.]: walls about 14 m, drum and dome adding about 8 m.

**Reference images:**
- Porch: https://commons.wikimedia.org/wiki/File:Church_of_St._James,_Jerusalem,_Israel.jpg
- https://commons.wikimedia.org/wiki/File:Portal_of_Saint_James_Cathedral_in_Jerusalem.jpg
- https://biblewalks.com/Photos20/StJames5.jpg
- Courtyard: https://biblewalks.com/Photos20/StJames12.jpg

---

## 4. St Mary of the Germans

**Location and size:** OSM way 290733222 (https://www.openstreetmap.org/way/290733222). Its centre is at about x −230, z 277, on the slope above the Western Wall plaza.
- Smallest box: **25.3 m east–west × 15.4 m north–south**, area 218 m². Terrain grid: **759 m**. These OSM figures are the only dimensions I could find.
- OSM tags it `building:levels=5`, which is wrong for a ruin. Override it.

**Plan:**
- "a Romanesque church with a nave, two aisles and apses" (Ordines Militares 2016, https://apcz.umk.pl/OM/article/download/OM.2016.002/12007/31490).
- Decorated with Crusader "elbow-columns", columns that sit on short brackets instead of reaching the floor (same source).
- Founded 1126–28, ruined after 1244. Ruins found in 1872, excavated from 1968 and stabilised as an archaeological garden (https://en.wikipedia.org/wiki/Church_of_Saint_Mary_of_the_Germans; https://jerusalemfoundation.org/old-project/st-marys-of-the-german-knights/).

**Ruin state (from https://commons.wikimedia.org/wiki/File:Old_Jerusalem_Remnants_of_St._Mary%27s_church.jpg):**
- Roofless.
- Three east apses survive to about 6–8 m [est.]. The central one has one round-headed window; a side apse has two windows, one above the other.
- Pier stumps about 1 m high on a paved floor.
- Pointed arches in the side walls.
- Colours: walls **#877563** in shade, paving **#c1b7a5**.
- Detailed dimensions are in Ben-Dov's 1993 restoration report (*Ancient Churches Revealed*, pp.140–142), which isn't online.

**Further images:**
- https://commons.wikimedia.org/wiki/File:Old_Jerusalem_German_hospital_and_church_of_St_Mary.jpg
- https://commons.wikimedia.org/wiki/File:Jerusalem_Plan_of_crusader-era_complex_(6036361584).jpg

---

## 5. Templum Domini and Templum Salomonis (Crusader Haram)

**Dome of the Rock as Templum Domini:**
- **Cross:** Theoderich, about 1172, describes "a great ball with a gilded cross above it" on the summit (https://sourcebooks.web.fordham.edu/med/salahdin.asp). Model a gilded sphere about 1–1.5 m across with a cross of about 3 m above it, replacing the finial [est.; no size is recorded]. On 2 October 1187 "the cross on top of the dome was replaced by a crescent" (https://en.wikipedia.org/wiki/Dome_of_the_Rock).
- **Inside:** the Rock was covered in marble to make a choir with a high altar [Boase p.87]. There was an iron grille dated 1162, an altar of St Nicholas and a painting of the Presentation (https://cojs.org/dome_of_the_rock_renovations-_1099-1187/).
- **Around it:** a cloister and monastic buildings stood on the platform, with small domed open-arched shrines [Boase p.87].
- **Rededication:** probably 1142 [Boase].
- **Dome height:** OSM's `height=17` is unreliable for the apex; keep your existing model's apex.

**al-Aqsa as Templum Salomonis:**
- It was first the royal palace, then wholly the Templars' headquarters, and the king moved to the Tower of David [Boase p.88].
- Crusader work survived in the eastern aisles and in "long vaulted rooms" alongside until 1938–42.
- The Templars' new church was never finished: Theoderich still saw it unfinished in 1172.
- Its stables were in the Herodian vaults at the south-east corner, now known as Solomon's Stables.
- The Templars had added grain stores and latrines. Saladin had these structures removed and the columns the Latins had installed taken out (Fordham sourcebook).
- The upper part of today's porch facade is dated **1227** by inscription, so it is not Crusader [Boase p.88].
- In the Crusader scene, add low vaulted annexes along the west and east flanks and shrines on the platform. Leave the porch at its pre-1227 height.

---

## What most sells realism in the Crusader era (ranked)

1. **Two grey domes of different sizes plus a red-tiled square tower** on the Holy Sepulchre's skyline: a big low dome on a drum to the west, a smaller dome on a tall windowed drum at the crossing, and the gilded cross. For years before 1719, swap the rotunda dome for the **open truncated timber cone** and give the tower its extra storeys and cupola.
2. **Flat limestone roof terraces everywhere** (ambulatory, transepts, Ethiopian court), with low parapets and small cell buildings. The flat Levantine roofscape is what tells the viewer where they are.
3. **Twin pointed portals and twin windows under heavy moulded arches**, with the right portal blocked and a thick cornice line. Depth comes from 3–4 stepped arch rings, not texture.
4. **Two kinds of stone side by side:** warm golden facade ashlar (#baa796) next to cool grey-white tower and chapel walls (#c4b7a4 and #99a0a6), plus darker weathering at the base.
5. **St Anne as a severe stone box:** no tower, a stone saucer dome, small round-headed windows, and a three-sided east apse.
6. **A gilded ball and cross on the Dome of the Rock** and Templar annexes around al-Aqsa. They are small, but they mark the era at a glance.
7. Ruins (St Mary of the Germans) as roofless shells with surviving apses. They read best close up.

---

I didn't verify the 29 m tower height (custodia.org was blocked), the exterior form of St James's dome, the Dome of the Rock's apex height, or any St Mary dimension beyond OSM. The colour hexes depend on each photo's exposure, so treat them as starting values. I saved no files; the downloads and photos used for sampling are in the session scratchpad at `/private/tmp/claude-501/-Users-jacobkupferman-Desktop-wustl-FL-26-CSE-2004-Web-Development-final-project/e30100d3-2e25-4288-b1fa-ab33930539f2/scratchpad/`.
